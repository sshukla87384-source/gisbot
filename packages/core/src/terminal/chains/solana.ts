import { loadConfig } from "@gis/config";
import { Connection, Keypair, LAMPORTS_PER_SOL, PublicKey, SystemProgram, Transaction, sendAndConfirmTransaction } from "@solana/web3.js";
import { deriveEd25519Seed, PATHS } from "../seed.js";
import type { ChainAdapter, GasInfo, ScanResult, SweepResult, WitnessView } from "../types.js";
import { fmtUnits, hostOf, httpJson } from "../types.js";

/**
 * Native SOL. Each payment slot is a Phantom-compatible derivation
 * (m/44'/501'/i'/0'), so the same 12 words restore every address in Phantom
 * if the operator ever needs to. Settlement = finalized balance. Sweeping
 * sends the whole balance minus the 5 000-lamport fee, which leaves the
 * account at zero and lets the runtime reclaim it — no rent to think about.
 *
 * Only the native SOL balance at "finalized" commitment counts. A token sent
 * to the address — whatever it is called — is not SOL and changes nothing.
 */
const FEE = 5_000n;
/** A second, independently run RPC — asked only to confirm what the first one says. */
const SECOND_RPC = "https://solana-rpc.publicnode.com";
/** Slots a provider may trail the best one and still count as at the tip (≈ 2 minutes). */
const LAG_SLOTS = 300;
const MIN_SWEEP_LAMPORTS = 10_000n;

export class SolanaAdapter implements ChainAdapter {
  readonly code = "sol";
  readonly asset = "SOL";
  readonly chainLabel = "Solana";
  readonly decimals = 9;
  readonly stable = false;
  readonly confirmations = 1;
  readonly priceId = "solana";
  readonly quoteDecimals = 6;
  readonly defaultSweepMinUsd = 0.5;
  private conn: Connection | null = null;

  private connection(): Connection {
    if (!this.conn) this.conn = new Connection(this.rpcUrl(), { commitment: "confirmed" });
    return this.conn;
  }

  private async keypair(index: number): Promise<Keypair> {
    return Keypair.fromSeed(await deriveEd25519Seed(PATHS.sol(index)));
  }

  async address(index: number): Promise<string> {
    return (await this.keypair(index)).publicKey.toBase58();
  }

  validateAddress(addr: string): boolean {
    try {
      return PublicKey.isOnCurve(new PublicKey(addr).toBytes());
    } catch {
      return false;
    }
  }

  private rpcUrl(): string {
    return loadConfig().SOLANA_RPC_URL ?? "https://api.mainnet-beta.solana.com";
  }

  explorer(address: string): string {
    return `https://solscan.io/account/${address}`;
  }

  async scan(address: string): Promise<ScanResult> {
    const pk = new PublicKey(address);
    const [finalized, processed] = await Promise.all([
      this.connection().getBalance(pk, "finalized"),
      this.connection().getBalance(pk, "processed"),
    ]);
    const confirmed = BigInt(finalized);
    const seen = BigInt(Math.max(processed, finalized));
    return { confirmed, pending: seen - confirmed, txids: [], notFinal: seen > confirmed, source: hostOf(this.rpcUrl()) };
  }

  /** Each RPC's own finalized balance, with the slot it was read at. */
  async witness(address: string): Promise<WitnessView[]> {
    const urls = [...new Set([this.rpcUrl(), SECOND_RPC])];
    const ask = async (url: string): Promise<{ slot: number; value: bigint }> => {
      const r = await httpJson<{ result?: { context?: { slot?: number }; value?: number }; error?: { message?: string } }>(url, {
        method: "POST", headers: { "content-type": "application/json" }, timeoutMs: 8_000,
        body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "getBalance", params: [address, { commitment: "finalized" }] }),
      });
      const slot = Number(r.result?.context?.slot);
      const value = r.result?.value;
      if (r.error || !Number.isInteger(slot) || slot <= 0 || typeof value !== "number" || !Number.isInteger(value) || value < 0) {
        throw new Error(`solana getBalance: ${r.error?.message ?? "no result"}`);
      }
      return { slot, value: BigInt(value) };
    };
    const looks = await Promise.all(urls.map((u) => ask(u).catch(() => null)));
    const best = Math.max(0, ...looks.map((l) => l?.slot ?? 0));
    return urls.map((u, i): WitnessView => {
      const l = looks[i];
      if (!l) return { source: hostOf(u), seen: null, final: null, fresh: false, note: "no answer" };
      const fresh = best - l.slot <= LAG_SLOTS;
      return { source: hostOf(u), seen: l.value, final: l.value, fresh, ...(fresh ? {} : { note: "behind the network" }) };
    });
  }

  async sweep(index: number, payout: string, minUnits: bigint): Promise<SweepResult> {
    const kp = await this.keypair(index);
    const conn = this.connection();
    const balance = BigInt(await conn.getBalance(kp.publicKey, "finalized"));
    if (balance <= FEE || balance < MIN_SWEEP_LAMPORTS) return { kind: "skipped", note: "nothing to sweep" };
    if (balance < minUnits) return { kind: "skipped", note: `below sweep minimum (${fmtUnits(balance, 9, 4)} SOL)` };
    const amount = balance - FEE;
    const tx = new Transaction().add(SystemProgram.transfer({ fromPubkey: kp.publicKey, toPubkey: new PublicKey(payout), lamports: Number(amount) }));
    const sig = await sendAndConfirmTransaction(conn, tx, [kp], { commitment: "confirmed" });
    return { kind: "done", txid: sig, amount };
  }

  async gas(): Promise<GasInfo | null> {
    // Fees come out of the swept balance itself; nothing to fund.
    return null;
  }
}

export const LAMPORTS = BigInt(LAMPORTS_PER_SOL);
