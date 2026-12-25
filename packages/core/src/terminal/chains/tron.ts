import { loadConfig } from "@gis/config";
import { secp256k1 } from "@noble/curves/secp256k1";
import { keccak_256 } from "@noble/hashes/sha3";
import { sha256 } from "@noble/hashes/sha256";
import { bytesToHex, hexToBytes } from "@noble/hashes/utils";
import { createBase58check } from "@scure/base";
import { deriveSecp, PATHS } from "../seed.js";
import type { ChainAdapter, ForeignTransfer, GasInfo, ScanResult, SweepResult, WitnessView } from "../types.js";
import { claimsToBe, fmtUnits, hostOf, httpJson, minBig } from "../types.js";

/**
 * USDT-TRC20 on Tron, talked to directly over TronGrid's HTTP API — no
 * TronWeb: address = base58check(0x41 ‖ keccak(pubkey)[12:]), and a
 * transaction is signed by putting a recoverable secp256k1 signature of its
 * txID into `signature[]`.
 *
 * Sweeping on Tron is the expensive one: a TRC-20 transfer burns ~15–30 TRX of
 * energy unless the sender has staked. The main address (slot 0) forwards TRX
 * to the payment address first, then the payment address sends its USDT on.
 * That is why the default sweep minimum for this chain is higher.
 *
 * WHAT COUNTS AS PAID. One thing only: the balance that Tether's own contract
 * (USDT below) reports for the payment address in SOLIDIFIED state — blocks
 * that two thirds of the super representatives have built on and that cannot
 * be undone. Not a list of transfers, not a transaction hash, not what an
 * explorer or a wallet app shows. That single rule is what makes every "flash
 * USDT" trick worthless here:
 *   • a look-alike token is another contract — this one never hears of it;
 *   • a transfer that failed (out of energy, reverted) moves no balance;
 *   • an unconfirmed or dropped transfer never reaches solidified state.
 * The transfer list is still read, but only to show transaction ids.
 */
/** Tether's TRC-20 contract. The only token this adapter ever counts. */
const USDT = "TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t";
const b58 = createBase58check(sha256);
const SUN = 1_000_000n;
/** Fallback TRX for one TRC-20 transfer when the dry run cannot price it. */
const GAS_TRX = 30n * SUN;
const LOW_TRX = 60n * SUN;
/** Worst-case energy price (sun per unit) — the chain's dynamic price tops out around here. */
const SUN_PER_ENERGY = 420n;

function grid(): string {
  return "https://api.trongrid.io";
}

function headers(): Record<string, string> {
  const key = loadConfig().TRONGRID_API_KEY;
  return { "content-type": "application/json", ...(key ? { "TRON-PRO-API-KEY": key } : {}) };
}

/** A java-tron HTTP gateway: `/wallet/*` is the newest state, `/walletsolidity/*` the irreversible one. */
interface TronNode {
  name: string;
  full: string;
  solid: string;
  /** Send the TronGrid API key along. */
  keyed: boolean;
}

/**
 * Every provider asked about a payment, each on its own. TronGrid is the Tron
 * network's own gateway and the one payments are read from; the others are run
 * by different companies and exist to catch the day one of them is wrong.
 * TRON_WITNESS_URLS adds more (comma separated, any gateway that serves both
 * /wallet and /walletsolidity — GetBlock, QuickNode, Chainstack, your own node).
 */
function tronNodes(): TronNode[] {
  const extra = (loadConfig().TRON_WITNESS_URLS ?? "").split(",").map((u) => u.trim().replace(/\/+$/, "")).filter((u) => /^https:\/\//.test(u));
  const list: TronNode[] = [
    { name: "api.trongrid.io", full: grid(), solid: grid(), keyed: true },
    { name: "publicnode.com", full: "https://tron-rpc.publicnode.com", solid: "https://tron-solidity-rpc.publicnode.com", keyed: false },
    ...extra.map((u) => ({ name: hostOf(u), full: u, solid: u, keyed: false })),
  ];
  const seen = new Set<string>();
  return list.filter((n) => (seen.has(n.solid) ? false : (seen.add(n.solid), true)));
}

const nodeHeaders = (n: TronNode): Record<string, string> => (n.keyed ? headers() : { "content-type": "application/json" });

/** The node answered, but not with a balance (as opposed to: it did not answer). */
class NoResult extends Error {}

/**
 * `balanceOf(holder)` on the official USDT contract through one node.
 * Throws unless the node returned a clean number — an error payload is never
 * read as "zero", and never as anything else either.
 */
async function usdtAt(base: string, state: "wallet" | "walletsolidity", holder: string, hdrs: Record<string, string>, timeoutMs = 10_000): Promise<bigint> {
  const call = async (owner: string): Promise<bigint> => {
    const r = await httpJson<{ result?: { result?: boolean; code?: string; message?: string }; constant_result?: string[] }>(`${base}/${state}/triggerconstantcontract`, {
      method: "POST", headers: hdrs, timeoutMs,
      body: JSON.stringify({ owner_address: owner, contract_address: USDT, function_selector: "balanceOf(address)", parameter: abiAddress(holder), visible: true }),
    });
    const hex = r.constant_result?.[0];
    const refused = r.result?.result === false || (typeof r.result?.code === "string" && r.result.code !== "SUCCESS");
    // A uint256 is exactly one 32-byte word. Anything else — an empty result,
    // revert data, a truncated body — is not a balance.
    if (refused || typeof hex !== "string" || !/^[0-9a-fA-F]{64}$/.test(hex)) {
      throw new NoResult(`tron ${state} balanceOf: ${r.result?.code ?? "no result"}`);
    }
    return BigInt(`0x${hex}`);
  };
  try {
    return await call(holder);
  } catch (e) {
    // A payment address has usually never held TRX, so the network does not
    // know it as an account yet. A node that refuses such a caller is asked
    // again with the token contract itself as the caller — the answer to a
    // read-only balanceOf does not depend on who asks.
    if (e instanceof NoResult) return call(USDT);
    throw e;
  }
}

/** Number and time of the newest solidified block a node knows. */
async function solidHead(base: string, hdrs: Record<string, string>): Promise<{ number: number; timestamp: number }> {
  const r = await httpJson<{ block_header?: { raw_data?: { number?: number; timestamp?: number } } }>(`${base}/walletsolidity/getnowblock`, {
    method: "POST", headers: hdrs, timeoutMs: 8_000, body: "{}",
  });
  const number = Number(r.block_header?.raw_data?.number);
  const timestamp = Number(r.block_header?.raw_data?.timestamp);
  if (!Number.isFinite(number) || number <= 0) throw new Error("tron getnowblock: no block number");
  return { number, timestamp: Number.isFinite(timestamp) ? timestamp : 0 };
}

interface Trc20Row {
  transaction_id: string;
  value: string;
  to: string;
  from?: string;
  type?: string;
  token_info?: { address?: string; symbol?: string; name?: string; decimals?: number };
}

/** A node this far behind is not at the tip, and its "not there" is not a denial (Tron: a block every 3 s). */
const BEHIND_BLOCKS = 40;
const BEHIND_MS = 3 * 60_000;

function addrFromPub(pub: Uint8Array): { base58: string; hex: string } {
  const uncompressed = pub.length === 65 ? pub : secp256k1.ProjectivePoint.fromHex(pub).toRawBytes(false);
  const h = keccak_256(uncompressed.slice(1));
  const payload = new Uint8Array(21);
  payload[0] = 0x41;
  payload.set(h.slice(12), 1);
  return { base58: b58.encode(payload), hex: bytesToHex(payload) };
}

function toHexAddr(base58: string): string {
  return bytesToHex(b58.decode(base58));
}

/** ABI word for an address (20 bytes, no 0x41 prefix) or a uint. */
function abiAddress(base58: string): string {
  return toHexAddr(base58).slice(2).padStart(64, "0");
}
function abiUint(n: bigint): string {
  return n.toString(16).padStart(64, "0");
}

interface TronTx {
  txID: string;
  raw_data_hex: string;
  raw_data: unknown;
  visible?: boolean;
  signature?: string[];
}

function signTx(tx: TronTx, priv: Uint8Array): TronTx {
  const hash = sha256(hexToBytes(tx.raw_data_hex));
  const sig = secp256k1.sign(hash, priv);
  const v = (sig.recovery ?? 0) + 27;
  const hex = bytesToHex(sig.toCompactRawBytes()) + v.toString(16).padStart(2, "0");
  return { ...tx, signature: [hex] };
}

/** Wait for a broadcast transaction to be executed; throw if it failed or never showed. */
async function awaitReceipt(txid: string): Promise<void> {
  for (let i = 0; i < 20; i++) {
    await new Promise((r) => setTimeout(r, 3000));
    const info = await httpJson<{ id?: string; receipt?: { result?: string }; result?: string; resMessage?: string }>(`${grid()}/wallet/gettransactioninfobyid`, {
      method: "POST", headers: headers(), body: JSON.stringify({ value: txid }),
    }).catch(() => null);
    if (!info?.id) continue; // not yet in a block
    const res = info.receipt?.result ?? (info.result === "FAILED" ? "FAILED" : "SUCCESS");
    if (res === "SUCCESS") return;
    const msg = info.resMessage ? Buffer.from(info.resMessage, "hex").toString("utf8") : res;
    throw new Error(`tron tx ${txid} failed: ${msg}`);
  }
  throw new Error(`tron tx ${txid} not confirmed in time`);
}

async function broadcast(tx: TronTx): Promise<string> {
  const r = await httpJson<{ result?: boolean; txid?: string; code?: string; message?: string }>(`${grid()}/wallet/broadcasttransaction`, {
    method: "POST", headers: headers(), body: JSON.stringify(tx),
  });
  if (!r.result) {
    const msg = r.message ? Buffer.from(r.message, "hex").toString("utf8") : r.code ?? "broadcast failed";
    throw new Error(`tron broadcast: ${r.code ?? ""} ${msg}`.trim());
  }
  return r.txid ?? tx.txID;
}

export class TronUsdtAdapter implements ChainAdapter {
  readonly code = "usdttrc20";
  readonly asset = "USDT";
  readonly chainLabel = "Tron (TRC20)";
  readonly decimals = 6;
  readonly stable = true;
  readonly confirmations = 19;
  readonly quoteDecimals = 2;
  readonly defaultSweepMinUsd = 20;
  readonly token = USDT;

  explorer(address: string): string {
    return `https://tronscan.org/#/address/${address}`;
  }

  private async key(index: number) {
    const { privateKey, publicKey } = await deriveSecp(PATHS.tron(index));
    return { privateKey, ...addrFromPub(publicKey) };
  }

  async address(index: number): Promise<string> {
    return (await this.key(index)).base58;
  }

  validateAddress(addr: string): boolean {
    try {
      const bytes = b58.decode(addr);
      return bytes.length === 21 && bytes[0] === 0x41;
    } catch {
      return false;
    }
  }

  /** Newest-state USDT balance, for sweeping. Throws when the node gives no clean answer. */
  private async usdtBalance(base58: string): Promise<bigint> {
    return usdtAt(grid(), "wallet", base58, headers());
  }

  private async trxBalance(base58: string): Promise<bigint> {
    const r = await httpJson<{ balance?: number }>(`${grid()}/wallet/getaccount`, {
      method: "POST", headers: headers(), body: JSON.stringify({ address: base58, visible: true }),
    });
    return BigInt(r.balance ?? 0);
  }

  /**
   * Solidified transfers of the OFFICIAL contract into `address`, newest first.
   * The endpoint also lists Approval events, where `to` is the spender and
   * `value` the allowance — anyone could approve a payment address for a
   * million USDT for a few TRX — so only real transfers are kept, and each row's
   * own contract is checked rather than trusting the query filter alone.
   */
  private async officialTransfers(address: string): Promise<Trc20Row[]> {
    const r = await httpJson<{ data?: Trc20Row[] }>(
      `${grid()}/v1/accounts/${address}/transactions/trc20?only_to=true&only_confirmed=true&contract_address=${USDT}&limit=50`,
      { headers: headers() },
    );
    return (r.data ?? []).filter((row) => row.type === "Transfer" && row.to === address && (row.token_info?.address ?? USDT) === USDT);
  }

  async scan(address: string): Promise<ScanResult> {
    // TronGrid first. When it does not answer at all (it rate-limits callers
    // without an API key, and has its outages), the next provider is asked the
    // same two questions — a payment must not go unseen because one gateway is
    // busy. Which provider answered is recorded; the second confirmation in
    // terminal.service then has to come from somewhere else, or from time.
    let lastError: unknown = null;
    for (const node of tronNodes()) {
      const hdrs = nodeHeaders(node);
      const [solidR, headR] = await Promise.allSettled([
        usdtAt(node.solid, "walletsolidity", address, hdrs),
        usdtAt(node.full, "wallet", address, hdrs),
      ]);
      const solid = solidR.status === "fulfilled" ? solidR.value : null;
      const head = headR.status === "fulfilled" ? headR.value : null;
      if (solid === null && head === null) {
        lastError = solidR.status === "rejected" ? solidR.reason : null;
        continue;
      }
      // Nothing there in either state: the usual answer, and the cheapest.
      if ((solid ?? 0n) === 0n && (head ?? 0n) === 0n) return { confirmed: 0n, pending: 0n, txids: [], source: node.name };

      // Transaction ids for the record. Never needed to settle.
      const rows = await this.officialTransfers(address).catch(() => [] as Trc20Row[]);
      const txids = [...new Set(rows.map((r) => r.transaction_id))];

      if (solid !== null) {
        // Final AND still there: never more than the newest state shows.
        const confirmed = head === null ? solid : minBig(solid, head);
        const pending = head !== null && head > confirmed ? head - confirmed : 0n;
        return { confirmed, pending, txids, notFinal: pending > 0n, source: node.name };
      }
      // The solidified state could not be read. Second-best proof, still two
      // facts that must agree: TronGrid lists these transfers of the official
      // contract as solidified, AND that much is really on the address now.
      const listed = rows.reduce((sum, r) => sum + BigInt(/^\d+$/.test(r.value) ? r.value : "0"), 0n);
      const confirmed = minBig(listed, head ?? 0n);
      return { confirmed, pending: (head ?? 0n) - confirmed, txids, notFinal: true, source: `${node.name} (transfer list)` };
    }
    throw new Error(`tron: no balance from any node (${String(lastError ?? "").slice(0, 120)})`);
  }

  /** Every node's own answer about `address`: what it sees now, and what it calls final. */
  async witness(address: string): Promise<WitnessView[]> {
    const looks = await Promise.all(tronNodes().map(async (n) => {
      const hdrs = nodeHeaders(n);
      const [fin, seen, blk] = await Promise.allSettled([
        usdtAt(n.solid, "walletsolidity", address, hdrs, 8_000),
        usdtAt(n.full, "wallet", address, hdrs, 8_000),
        solidHead(n.solid, hdrs),
      ]);
      return {
        name: n.name,
        final: fin.status === "fulfilled" ? fin.value : null,
        seen: seen.status === "fulfilled" ? seen.value : null,
        block: blk.status === "fulfilled" ? blk.value : null,
      };
    }));
    const best = Math.max(0, ...looks.map((l) => l.block?.number ?? 0));
    return looks.map((l): WitnessView => {
      if (l.final === null && l.seen === null) return { source: l.name, seen: null, final: null, fresh: false, note: "no answer" };
      // Is this node at the tip? Only then does "I do not see it" mean anything.
      const fresh = l.block !== null && best - l.block.number <= BEHIND_BLOCKS && (l.block.timestamp === 0 || Date.now() - l.block.timestamp <= BEHIND_MS);
      return { source: l.name, seen: l.seen ?? l.final, final: l.final, fresh, ...(fresh ? {} : { note: l.block === null ? "block height unknown" : "behind the network" }) };
    });
  }

  /** TRC-20 transfers into `address` that are NOT Tether's contract. */
  async foreign(address: string): Promise<ForeignTransfer[]> {
    const r = await httpJson<{ data?: Trc20Row[] }>(`${grid()}/v1/accounts/${address}/transactions/trc20?only_to=true&limit=50`, { headers: headers() });
    const out: ForeignTransfer[] = [];
    for (const row of r.data ?? []) {
      const contract = row.token_info?.address;
      if (row.type !== "Transfer" || row.to !== address || !contract || contract === USDT) continue;
      const decimals = Number(row.token_info?.decimals);
      const dp = Number.isInteger(decimals) && decimals >= 0 && decimals <= 36 ? decimals : 0;
      const symbol = String(row.token_info?.symbol ?? "?").slice(0, 24);
      const name = String(row.token_info?.name ?? "").slice(0, 40);
      out.push({
        contract, symbol, name,
        amount: /^\d+$/.test(row.value) ? fmtUnits(BigInt(row.value), dp, Math.min(dp, 6)) : "?",
        txid: row.transaction_id,
        lookalike: claimsToBe("USDT", symbol, name),
      });
    }
    return out;
  }

  async sweep(index: number, payout: string, minUnits: bigint): Promise<SweepResult> {
    const payer = await this.key(index);
    const balance = await this.usdtBalance(payer.base58);
    if (balance === 0n) return { kind: "skipped", note: "nothing to sweep" };
    if (balance < minUnits) return { kind: "skipped", note: `below sweep minimum (${fmtUnits(balance, 6, 2)} USDT)` };

    // Price the transfer with a dry run: energy differs a lot depending on
    // whether the payout wallet already holds USDT, and a flat budget that
    // comes up short burns every TRX of it on a failed transfer.
    let gasNeeded = GAS_TRX;
    try {
      const dry = await httpJson<{ energy_used?: number; result?: { result?: boolean } }>(`${grid()}/wallet/triggerconstantcontract`, {
        method: "POST", headers: headers(),
        body: JSON.stringify({ owner_address: payer.base58, contract_address: USDT, function_selector: "transfer(address,uint256)", parameter: abiAddress(payout) + abiUint(balance), visible: true }),
      });
      if (dry.energy_used && dry.energy_used > 0) {
        gasNeeded = (BigInt(dry.energy_used) * SUN_PER_ENERGY * 13n) / 10n + 2n * SUN; // +30 % and bandwidth
      }
    } catch { /* fall back to the flat budget */ }
    const trx = await this.trxBalance(payer.base58);
    if (trx < gasNeeded) {
      const main = await this.key(0);
      const mainTrx = await this.trxBalance(main.base58);
      const need = gasNeeded - trx;
      if (mainTrx < need + 2n * SUN) {
        return { kind: "pending", note: `main address ${main.base58} needs TRX for energy (has ${fmtUnits(mainTrx, 6, 2)}, needs ≥ ${fmtUnits(need + 2n * SUN, 6, 2)})` };
      }
      const created = await httpJson<TronTx & { Error?: string }>(`${grid()}/wallet/createtransaction`, {
        method: "POST", headers: headers(),
        body: JSON.stringify({ owner_address: main.base58, to_address: payer.base58, amount: Number(need), visible: true }),
      });
      if (!created.txID) throw new Error(`tron createtransaction: ${created.Error ?? "no txID"}`);
      const txid = await broadcast(signTx(created, main.privateKey));
      return { kind: "pending", note: `TRX sent for energy (${txid}) — transfer on next tick` };
    }
    const trig = await httpJson<{ result?: { result?: boolean; message?: string }; transaction?: TronTx }>(`${grid()}/wallet/triggersmartcontract`, {
      method: "POST", headers: headers(),
      body: JSON.stringify({
        owner_address: payer.base58, contract_address: USDT, function_selector: "transfer(address,uint256)",
        parameter: abiAddress(payout) + abiUint(balance), fee_limit: Number(gasNeeded), call_value: 0, visible: true,
      }),
    });
    if (!trig.result?.result || !trig.transaction) {
      const msg = trig.result?.message ? Buffer.from(trig.result.message, "hex").toString("utf8") : "trigger failed";
      throw new Error(`tron triggersmartcontract: ${msg}`);
    }
    const txid = await broadcast(signTx(trig.transaction, payer.privateKey));
    // "Broadcast accepted" is not "executed": an OUT_OF_ENERGY transfer would
    // otherwise be recorded as swept while the USDT sits where it was.
    await awaitReceipt(txid);
    return { kind: "done", txid, amount: balance };
  }

  async gas(): Promise<GasInfo | null> {
    const main = await this.key(0);
    const bal = await this.trxBalance(main.base58);
    return {
      address: main.base58,
      symbol: "TRX",
      balance: fmtUnits(bal, 6, 2),
      low: bal < LOW_TRX,
      hint: `Keep TRX here; every USDT sweep forwards ≈ ${fmtUnits(GAS_TRX, 6, 0)} TRX of energy to the payment address (priced per transfer by a dry run). Staking TRX for energy on this address makes sweeps nearly free.`,
    };
  }
}
