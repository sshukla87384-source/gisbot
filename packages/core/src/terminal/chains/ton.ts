import { loadConfig } from "@gis/config";
import { Address, SendMode, TonClient, WalletContractV4, internal } from "@ton/ton";
import { keyPairFromSeed } from "@ton/crypto";
import { deriveEd25519Seed, PATHS } from "../seed.js";
import type { ChainAdapter, GasInfo, ScanResult, SweepResult, WitnessView } from "../types.js";
import { fmtUnits, httpJson } from "../types.js";

/**
 * Native Toncoin. Each payment slot is its own wallet-v4 contract. A wallet
 * contract does not have to be deployed to RECEIVE — the address is derived
 * from the code + public key — so the customer is shown the non-bounceable
 * ("UQ…") form, which is the one that credits an undeployed wallet. The first
 * outgoing transfer (the sweep) carries the deploy, paid from the balance, and
 * mode 128+32 sends everything that is left and frees the account.
 *
 * Talks to toncenter; a free API key (@tonapibot) lifts the 1 req/s limit.
 *
 * Only the wallet's native Toncoin balance counts. A jetton — any token, real
 * or made up, including one that calls itself TON or USDT — lives in a
 * separate jetton-wallet contract and never changes this balance; a transfer
 * that bounced leaves nothing behind.
 */
const MIN_SWEEP = 50_000_000n; // 0.05 TON — below this the deploy fee eats it
/** tonapi.io — a second, independently run indexer, asked only to confirm. */
const TONAPI = "https://tonapi.io";
/** Masterchain blocks a provider may trail the best one and still count as at the tip. */
const LAG_SEQNO = 60;

export class TonAdapter implements ChainAdapter {
  readonly code = "ton";
  readonly asset = "TON";
  readonly chainLabel = "TON";
  readonly decimals = 9;
  readonly stable = false;
  readonly confirmations = 1;
  readonly priceId = "the-open-network";
  readonly quoteDecimals = 4;
  readonly defaultSweepMinUsd = 0.5;
  private client: TonClient | null = null;

  private ton(): TonClient {
    if (!this.client) {
      const apiKey = loadConfig().TONCENTER_API_KEY;
      this.client = new TonClient({ endpoint: "https://toncenter.com/api/v2/jsonRPC", ...(apiKey ? { apiKey } : {}) });
    }
    return this.client;
  }

  private async wallet(index: number) {
    const seed = await deriveEd25519Seed(PATHS.ton(index));
    const keyPair = keyPairFromSeed(Buffer.from(seed));
    const wallet = WalletContractV4.create({ workchain: 0, publicKey: keyPair.publicKey });
    return { keyPair, wallet };
  }

  async address(index: number): Promise<string> {
    const { wallet } = await this.wallet(index);
    return wallet.address.toString({ bounceable: false, testOnly: false });
  }

  validateAddress(addr: string): boolean {
    try {
      Address.parse(addr);
      return true;
    } catch {
      return false;
    }
  }

  explorer(address: string): string {
    return `https://tonviewer.com/${address}`;
  }

  async scan(address: string): Promise<ScanResult> {
    const bal = await this.ton().getBalance(Address.parse(address));
    // TON finalises in seconds; the balance the node reports is settled.
    return { confirmed: bal, pending: 0n, txids: [], source: "toncenter.com" };
  }

  /** toncenter and tonapi.io, each asked for the balance and for how far its masterchain has got. */
  async witness(address: string): Promise<WitnessView[]> {
    const viaCenter = async (): Promise<{ seqno: number | null; value: bigint }> => {
      const [bal, info] = await Promise.allSettled([this.ton().getBalance(Address.parse(address)), this.ton().getMasterchainInfo()]);
      if (bal.status !== "fulfilled") throw new Error("toncenter: no balance");
      return { seqno: info.status === "fulfilled" ? info.value.latestSeqno : null, value: bal.value };
    };
    const viaApi = async (): Promise<{ seqno: number | null; value: bigint }> => {
      const [acc, head] = await Promise.allSettled([
        httpJson<{ balance?: number | string }>(`${TONAPI}/v2/accounts/${encodeURIComponent(address)}`, { timeoutMs: 8_000 }),
        httpJson<{ seqno?: number }>(`${TONAPI}/v2/blockchain/masterchain-head`, { timeoutMs: 8_000 }),
      ]);
      if (acc.status !== "fulfilled") throw new Error("tonapi: no answer");
      const raw = acc.value.balance;
      if (!(typeof raw === "number" || typeof raw === "string") || !/^\d+$/.test(String(raw))) throw new Error("tonapi: no balance");
      const seqno = head.status === "fulfilled" && Number.isInteger(head.value.seqno) ? Number(head.value.seqno) : null;
      return { seqno, value: BigInt(String(raw)) };
    };
    const names = ["toncenter.com", "tonapi.io"];
    const looks = await Promise.all([viaCenter().catch(() => null), viaApi().catch(() => null)]);
    const best = Math.max(0, ...looks.map((l) => l?.seqno ?? 0));
    return looks.map((l, i): WitnessView => {
      const source = names[i] ?? "?";
      if (!l) return { source, seen: null, final: null, fresh: false, note: "no answer" };
      const fresh = l.seqno !== null && best - l.seqno <= LAG_SEQNO;
      return { source, seen: l.value, final: l.value, fresh, ...(fresh ? {} : { note: l.seqno === null ? "block height unknown" : "behind the network" }) };
    });
  }

  async sweep(index: number, payout: string, minUnits: bigint): Promise<SweepResult> {
    const { keyPair, wallet } = await this.wallet(index);
    const client = this.ton();
    const balance = await client.getBalance(wallet.address);
    if (balance < MIN_SWEEP) return { kind: "skipped", note: "nothing to sweep" };
    if (balance < minUnits) return { kind: "skipped", note: `below sweep minimum (${fmtUnits(balance, 9, 4)} TON)` };
    const opened = client.open(wallet);
    const seqno = await opened.getSeqno();
    await opened.sendTransfer({
      seqno,
      secretKey: keyPair.secretKey,
      sendMode: SendMode.CARRY_ALL_REMAINING_BALANCE | SendMode.DESTROY_ACCOUNT_IF_ZERO,
      messages: [internal({ to: Address.parse(payout), value: 0n, bounce: false, body: "sweep" })],
    });
    // External messages have no hash we can show before the block lands; the
    // wallet address itself is the reference.
    return { kind: "done", txid: `ton:${wallet.address.toString({ bounceable: false })}:${seqno}`, amount: balance };
  }

  async gas(): Promise<GasInfo | null> {
    return null; // fees come out of the swept balance
  }
}
