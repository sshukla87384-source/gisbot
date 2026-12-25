import { loadConfig } from "@gis/config";
import { bytesToHex } from "@noble/hashes/utils";
import {
  createPublicClient,
  createWalletClient,
  fallback,
  formatEther,
  http,
  isAddress,
  parseAbi,
  parseAbiItem,
  type Address,
  type Chain,
  type Hex,
} from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { bsc, polygon } from "viem/chains";
import { deriveSecp, PATHS } from "../seed.js";
import type { ChainAdapter, ForeignTransfer, GasInfo, ScanResult, SweepResult, WitnessView } from "../types.js";
import { claimsToBe, fmtUnits, hostOf, minBig } from "../types.js";

/**
 * USDT on an EVM chain (BNB Smart Chain, Polygon). One derivation path
 * (m/44'/60'/0'/0/i) serves every EVM chain, so slot i is the SAME address on
 * BSC and Polygon — convenient for the operator (one gas address to fund with
 * both BNB and POL), harmless for payments because each slot is used once.
 *
 * WHAT COUNTS AS PAID. The balance that Tether's own contract on this chain
 * reports for the payment address, in FINAL state:
 *   • read at the chain's "finalized" block (BSC fast finality, Polygon
 *     milestones — the block the validators can no longer undo), and
 *   • read again a fixed number of blocks behind the tip,
 * and the lower of the two is what is confirmed. A provider that can show
 * neither proves nothing, and the money stays "confirming" (see the age rule
 * in terminal.service). A token that merely calls itself USDT is a different
 * contract and never enters this balance; a transaction that was never mined,
 * or reverted, moves no balance at all.
 *
 * Sweep: the main address (slot 0) sends the payment address just enough gas
 * for one ERC-20 transfer, then the payment address transfers its USDT to the
 * payout wallet. Two ticks, no state kept — each tick looks at balances.
 */
const ERC20 = parseAbi([
  "function balanceOf(address) view returns (uint256)",
  "function transfer(address to, uint256 value) returns (bool)",
  "function symbol() view returns (string)",
  "function name() view returns (string)",
  "function decimals() view returns (uint8)",
]);
const TRANSFER = parseAbiItem("event Transfer(address indexed from, address indexed to, uint256 value)");
/**
 * Several public RPCs, tried in order. One URL was a single point of failure:
 * polygon-rpc.com stopped answering anonymous calls, so no Polygon payment was
 * ever read — customers paid, the terminal saw nothing. The operator's own URL
 * (BSC_RPC_URL / POLYGON_RPC_URL) always goes first.
 */
const rpcTransport = (urls: string[]) =>
  fallback(urls.map((u) => http(u, { timeout: 12_000, retryCount: 1 })), { retryCount: 1 });
const makeClient = (chain: Chain, rpcs: string[]) => createPublicClient({ chain, transport: rpcTransport(rpcs) });
type Pub = ReturnType<typeof makeClient>;
/** ONE provider, no fallback behind it: used wherever it matters WHO answered. */
const makeSingle = (chain: Chain, url: string) => createPublicClient({ chain, transport: http(url, { timeout: 8_000, retryCount: 0 }) });
type Single = ReturnType<typeof makeSingle>;

/** What one provider says about one address. */
interface Look {
  url: string;
  /** Its newest block. */
  head: bigint;
  /** Official-token balance at that block. */
  seen: bigint;
  /** The same in final state — null when this provider can show no final state at all. */
  final: bigint | null;
  /** It can read the chain's "finalized" block, and part of `seen` is not in it yet. */
  notFinal: boolean;
}

interface EvmSpec {
  code: string;
  chain: Chain;
  rpc: () => string[];
  token: Address;
  decimals: number;
  confirmations: number;
  chainLabel: string;
  gasSymbol: string;
  /** Gas to forward for one transfer, in gas units. */
  transferGas: bigint;
  /** Below this native balance on slot 0 the operator is warned. */
  lowGas: bigint;
  /** BIP-44 account for this chain's payment slots (slot 0 is shared). */
  account: number;
  /**
   * Blocks behind the tip at which the balance is read a second time. Deep
   * enough to be past any ordinary reorg, shallow enough that a normal
   * (non-archive) node still has the state — they keep about 128 blocks.
   */
  depth: bigint;
  /** A provider this many blocks behind the best one is not at the tip (≈ 2 minutes). */
  lag: bigint;
  /** Block-explorer page listing only the official token at an address. */
  explorer: (address: string) => string;
}

const uniq = (xs: Array<string | undefined>): string[] => [...new Set(xs.filter((x): x is string => Boolean(x && x.trim())))];

const SPECS: Record<string, EvmSpec> = {
  usdtbsc: {
    code: "usdtbsc",
    chain: bsc,
    rpc: () => uniq([
      loadConfig().BSC_RPC_URL,
      "https://bsc-dataseed.binance.org",
      "https://bsc-rpc.publicnode.com",
      "https://bsc-dataseed1.defibit.io",
      "https://bsc.drpc.org",
      "https://1rpc.io/bnb",
    ]),
    token: "0x55d398326f99059fF775485246999027B3197955",
    decimals: 18,
    confirmations: 12,
    chainLabel: "BNB Smart Chain (BEP20)",
    gasSymbol: "BNB",
    transferGas: 70_000n,
    lowGas: 3_000_000_000_000_000n, // 0.003 BNB ≈ 10 sweeps
    account: 0,
    depth: 64n, // ≈ 30 s at 0.45 s blocks
    lag: 300n,
    explorer: (a) => `https://bscscan.com/token/0x55d398326f99059fF775485246999027B3197955?a=${a}`,
  },
  usdtmatic: {
    code: "usdtmatic",
    chain: polygon,
    rpc: () => uniq([
      loadConfig().POLYGON_RPC_URL,
      "https://polygon-bor-rpc.publicnode.com",
      "https://polygon.drpc.org",
      "https://polygon.gateway.tenderly.co",
      "https://1rpc.io/matic",
      "https://polygon.llamarpc.com",
      "https://polygon-rpc.com",
    ]),
    token: "0xc2132D05D31c914a87C6611C10748AEb04B58e8F",
    decimals: 6,
    confirmations: 30,
    chainLabel: "Polygon (USDT)",
    gasSymbol: "POL",
    transferGas: 80_000n,
    lowGas: 1_000_000_000_000_000_000n, // 1 POL
    account: 1,
    depth: 30n, // ≈ 60 s at 2 s blocks
    lag: 60n,
    explorer: (a) => `https://polygonscan.com/token/0xc2132D05D31c914a87C6611C10748AEb04B58e8F?a=${a}`,
  },
};

export class EvmUsdtAdapter implements ChainAdapter {
  readonly code: string;
  readonly asset = "USDT";
  readonly chainLabel: string;
  readonly decimals: number;
  readonly stable = true;
  readonly confirmations: number;
  readonly quoteDecimals = 2;
  readonly defaultSweepMinUsd = 1;
  readonly token: string;
  private readonly spec: EvmSpec;
  private client: Pub | null = null;
  private readonly singles = new Map<string, Single>();
  /** Providers in the order to ask them, and when that order was last worked out. */
  private order: { at: number; urls: string[] } | null = null;

  constructor(code: "usdtbsc" | "usdtmatic") {
    const spec = SPECS[code];
    if (!spec) throw new Error(`unknown EVM spec ${code}`);
    this.spec = spec;
    this.code = spec.code;
    this.chainLabel = spec.chainLabel;
    this.decimals = spec.decimals;
    this.confirmations = spec.confirmations;
    this.token = spec.token;
  }

  explorer(address: string): string {
    return this.spec.explorer(address);
  }

  private pub(): Pub {
    if (!this.client) this.client = makeClient(this.spec.chain, this.spec.rpc());
    return this.client;
  }

  private async account(index: number) {
    const { privateKey } = await deriveSecp(index === 0 ? PATHS.evm(0) : PATHS.evm(index, this.spec.account));
    return privateKeyToAccount(`0x${bytesToHex(privateKey)}` as Hex);
  }

  async address(index: number): Promise<string> {
    return (await this.account(index)).address;
  }

  validateAddress(addr: string): boolean {
    return isAddress(addr);
  }

  private async tokenBalance(addr: Address): Promise<bigint> {
    return this.pub().readContract({ address: this.spec.token, abi: ERC20, functionName: "balanceOf", args: [addr] });
  }

  private single(url: string): Single {
    let c = this.singles.get(url);
    if (!c) {
      c = makeSingle(this.spec.chain, url);
      this.singles.set(url, c);
    }
    return c;
  }

  /**
   * Providers in the order to ask them. Re-ranked every five minutes:
   *   1. at the tip of the chain AND able to name the chain's finalized block
   *      (and not stuck on an old one) — these can prove a payment is final;
   *   2. at the tip, but cannot name a finalized block;
   *   3. behind or silent — last, so they are only asked when nobody else is left.
   * Within a group the configured order is kept, the operator's own URL first.
   * Without this a provider that still answers but has fallen behind keeps
   * saying "nothing there" about money that arrived long ago.
   */
  private async providers(): Promise<string[]> {
    const all = this.spec.rpc();
    if (this.order && Date.now() - this.order.at < 5 * 60_000 && this.order.urls.length === all.length) return this.order.urls;
    const state = await Promise.all(all.map(async (u) => {
      const c = this.single(u);
      const [head, fin] = await Promise.allSettled([c.getBlockNumber({ cacheTime: 0 }), c.getBlock({ blockTag: "finalized" })]);
      return {
        head: head.status === "fulfilled" ? head.value : null,
        fin: fin.status === "fulfilled" && typeof fin.value.number === "bigint" ? fin.value.number : null,
      };
    }));
    const best = state.reduce<bigint>((m, x) => (x.head !== null && x.head > m ? x.head : m), 0n);
    const bestFin = state.reduce<bigint>((m, x) => (x.fin !== null && x.fin > m ? x.fin : m), 0n);
    const rank = (i: number): number => {
      const x = state[i];
      if (!x || x.head === null || best - x.head > this.spec.lag) return 2;
      return x.fin !== null && bestFin - x.fin <= this.spec.lag ? 0 : 1;
    };
    const urls = [0, 1, 2].flatMap((r) => all.filter((_, i) => rank(i) === r));
    // Only remember a ranking that found someone; otherwise ask again next time.
    this.order = best > 0n ? { at: Date.now(), urls } : null;
    return urls;
  }

  /** One provider's own account of `addr`. Throws when it cannot even say what is there now. */
  private async look(url: string, addr: Address, always = false): Promise<Look> {
    const c = this.single(url);
    const read = (at: { blockTag: "finalized" } | { blockNumber: bigint } | Record<string, never>): Promise<bigint> =>
      c.readContract({ address: this.spec.token, abi: ERC20, functionName: "balanceOf", args: [addr], ...at });
    const [head, seen] = await Promise.all([c.getBlockNumber({ cacheTime: 0 }), read({})]);
    // Nothing there now: nothing to prove. The usual answer, two requests.
    if (seen === 0n && !always) return { url, head, seen, final: 0n, notFinal: false };
    const [fin, deep] = await Promise.allSettled([
      read({ blockTag: "finalized" }),
      head > this.spec.depth ? read({ blockNumber: head - this.spec.depth }) : Promise.reject(new Error("chain too short")),
    ]);
    const proofs: bigint[] = [];
    if (fin.status === "fulfilled") proofs.push(fin.value);
    if (deep.status === "fulfilled") proofs.push(deep.value);
    // Final = in every final state this provider can show, and still there now.
    const final = proofs.length > 0 ? minBig(seen, ...proofs) : null;
    return { url, head, seen, final, notFinal: fin.status === "fulfilled" && fin.value < seen };
  }

  /**
   * For a provider that can show no final state at all: what is on the
   * address now, minus whatever arrived in the last `depth` blocks according
   * to the token's own Transfer logs. Throws when it will not serve logs.
   */
  private async settledByLogs(l: Look, addr: Address): Promise<bigint> {
    const logs = await this.single(l.url).getLogs({
      address: this.spec.token,
      event: TRANSFER,
      args: { to: addr },
      fromBlock: l.head > 5000n ? l.head - 5000n : 0n,
      toBlock: l.head,
    });
    const safe = l.head - this.spec.depth;
    const recent = logs
      .filter((g) => g.blockNumber === null || g.blockNumber > safe)
      .reduce((sum, g) => sum + (g.args.value ?? 0n), 0n);
    return l.seen - (recent > l.seen ? l.seen : recent);
  }

  async scan(address: string): Promise<ScanResult> {
    const addr = address as Address;
    let first: Look | null = null;
    let proven: Look | null = null;
    let answered = 0;
    let lastError: unknown = null;
    for (const url of await this.providers()) {
      let l: Look;
      try {
        l = await this.look(url, addr);
      } catch (e) {
        lastError = e;
        continue;
      }
      answered++;
      if (!first) first = l;
      // The first provider at the tip sees nothing: that is the answer.
      if (first === l && l.seen === 0n) return { confirmed: 0n, pending: 0n, txids: [], source: hostOf(url) };
      // Money is there. The first provider that can show final state at all
      // decides how much of it is final; one that cannot is passed over.
      if (l.final !== null) {
        proven = l;
        break;
      }
      if (answered >= 3) break;
    }
    if (!first) throw lastError instanceof Error ? lastError : new Error(`${this.code}: no provider answered`);
    if (proven && proven.final !== null) {
      const seen = proven.seen > first.seen ? proven.seen : first.seen;
      return { confirmed: proven.final, pending: seen - proven.final, txids: [], notFinal: proven.notFinal, source: hostOf(proven.url) };
    }
    // No provider asked could show final state (public nodes often refuse
    // both). Whatever the logs cannot place safely stays pending; the terminal
    // confirms a balance that has stayed in place long enough.
    const settled = await this.settledByLogs(first, addr).catch(() => 0n);
    return { confirmed: settled, pending: first.seen - settled, txids: [], source: `${hostOf(first.url)} (logs)` };
  }

  /** Every provider's own answer, each asked separately. */
  async witness(address: string): Promise<WitnessView[]> {
    return this.views(address as Address, false);
  }

  /** The same against the main address, making each provider show whether it can read final state at all. */
  async health(): Promise<WitnessView[]> {
    return this.views((await this.account(0)).address, true);
  }

  private async views(addr: Address, always: boolean): Promise<WitnessView[]> {
    const urls = this.spec.rpc();
    const looks = await Promise.all(urls.map((u) => this.look(u, addr, always).catch(() => null)));
    const best = looks.reduce<bigint>((m, l) => (l && l.head > m ? l.head : m), 0n);
    return urls.map((u, i): WitnessView => {
      const l = looks[i];
      if (!l) return { source: hostOf(u), seen: null, final: null, fresh: false, note: "no answer" };
      const fresh = best - l.head <= this.spec.lag;
      return { source: hostOf(u), seen: l.seen, final: l.final, fresh, ...(fresh ? {} : { note: "behind the network" }) };
    });
  }

  /**
   * Token transfers into `address` from any contract other than the official
   * one. Needs a provider that serves logs without a contract filter; many
   * public ones refuse, in which case this simply finds nothing.
   */
  async foreign(address: string): Promise<ForeignTransfer[]> {
    const addr = address as Address;
    const official = this.spec.token.toLowerCase();
    const urls = (await this.providers()).slice(0, 3);
    for (const span of [5000n, 1000n]) {
      for (const url of urls) {
        const c = this.single(url);
        try {
          const head = await c.getBlockNumber({ cacheTime: 0 });
          const logs = await c.getLogs({ event: TRANSFER, args: { to: addr }, fromBlock: head > span ? head - span : 0n, toBlock: head });
          const out: ForeignTransfer[] = [];
          const meta = new Map<string, { symbol: string; name: string; decimals: number }>();
          for (const g of logs) {
            const contract = g.address.toLowerCase();
            // An NFT transfer shares the event name but carries no amount.
            if (contract === official || g.args.value === undefined) continue;
            if (!meta.has(contract)) {
              if (meta.size >= 4) continue; // spam: a few examples are enough
              const at = { address: g.address, abi: ERC20 } as const;
              const [symbol, name, decimals] = await Promise.all([
                c.readContract({ ...at, functionName: "symbol" }).catch(() => "?"),
                c.readContract({ ...at, functionName: "name" }).catch(() => ""),
                c.readContract({ ...at, functionName: "decimals" }).catch(() => 18),
              ]);
              meta.set(contract, { symbol: String(symbol).slice(0, 24), name: String(name).slice(0, 40), decimals: Number(decimals) });
            }
            const m = meta.get(contract);
            if (!m) continue;
            const dp = Number.isInteger(m.decimals) && m.decimals >= 0 && m.decimals <= 36 ? m.decimals : 18;
            out.push({
              contract: g.address, symbol: m.symbol, name: m.name,
              amount: fmtUnits(g.args.value, dp, Math.min(dp, 6)),
              txid: g.transactionHash ?? "",
              lookalike: claimsToBe("USDT", m.symbol, m.name),
            });
          }
          return out;
        } catch { /* this provider will not serve it — try the next, then a shorter span */ }
      }
    }
    return [];
  }

  async sweep(index: number, payout: string, minUnits: bigint): Promise<SweepResult> {
    const pub = this.pub();
    const payer = await this.account(index);
    const balance = await this.tokenBalance(payer.address);
    if (balance === 0n) return { kind: "skipped", note: "nothing to sweep" };
    if (balance < minUnits) return { kind: "skipped", note: `below sweep minimum (${fmtUnits(balance, this.decimals, 2)} USDT)` };

    const gasPrice = await pub.getGasPrice();
    const needed = this.spec.transferGas * gasPrice * 12n / 10n; // +20 % headroom
    const native = await pub.getBalance({ address: payer.address });
    if (native < needed) {
      // Step 1: fund the payment address from the main address.
      const main = await this.account(0);
      const mainBal = await pub.getBalance({ address: main.address });
      const sendGas = 21_000n * gasPrice;
      const topUp = needed - native;
      if (mainBal < topUp + sendGas) {
        return { kind: "pending", note: `main address ${main.address} needs ${this.spec.gasSymbol} for gas (has ${formatEther(mainBal)}, needs ≥ ${formatEther(topUp + sendGas)})` };
      }
      const wallet = createWalletClient({ account: main, chain: this.spec.chain, transport: rpcTransport(this.spec.rpc()) });
      const hash = await wallet.sendTransaction({ to: payer.address, value: topUp, gas: 21_000n });
      return { kind: "pending", note: `gas sent (${hash}) — transfer on next tick` };
    }
    // Step 2: move the USDT.
    const wallet = createWalletClient({ account: payer, chain: this.spec.chain, transport: rpcTransport(this.spec.rpc()) });
    const hash = await wallet.writeContract({
      address: this.spec.token, abi: ERC20, functionName: "transfer", args: [payout as Address, balance], gas: this.spec.transferGas,
    });
    // A hash is only a broadcast. A reverted transfer must come back as an
    // error so the row retries instead of being marked swept with the USDT
    // still on the payment address.
    const receipt = await pub.waitForTransactionReceipt({ hash, timeout: 90_000 });
    if (receipt.status !== "success") throw new Error(`transfer reverted ${hash}`);
    return { kind: "done", txid: hash, amount: balance };
  }

  async gas(): Promise<GasInfo | null> {
    const main = await this.account(0);
    const bal = await this.pub().getBalance({ address: main.address });
    return {
      address: main.address,
      symbol: this.spec.gasSymbol,
      balance: formatEther(bal),
      low: bal < this.spec.lowGas,
      hint: `Send a little ${this.spec.gasSymbol} here; each sweep uses ≈ ${formatEther(this.spec.transferGas * 3_000_000_000n)} ${this.spec.gasSymbol} at 3 gwei.`,
    };
  }
}
