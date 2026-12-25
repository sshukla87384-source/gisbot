/**
 * The words on the branded payment-QR card. The picture itself is drawn by the
 * bot (apps/telegram-bot/src/brand-qr.ts) — for its own messages and, through
 * /internal/qr, for the website — so both say the same thing.
 */
export interface QrCardWords {
  /** Small label at the top right. */
  tag?: string;
  /** The amount to pay, shown large under the code. */
  amount?: string;
  /** One short line of help under the amount. */
  note?: string;
}

export const upiQrWords = (rupees: string): QrCardWords => ({ tag: "UPI", amount: `\u20B9${rupees}`, note: "Scan with any UPI app" });

/** "Tron (TRC20)" → "TRC20"; a chain without a token standard keeps its name. */
const chainShort = (chain: string): string => chain.match(/\(([^)]+)\)/)?.[1] ?? chain;

export function cryptoQrWords(asset: string, chain: string, amount: string, memo = false): QrCardWords {
  return {
    tag: `${asset} \u00B7 ${chainShort(chain)}`,
    amount: `${amount} ${asset}`,
    // The code holds the address only: a memo chain needs the memo typed in as well.
    note: memo ? "Address only \u2014 add the memo / tag too" : `Send only on ${chain}`,
  };
}

export const binanceQrWords = (amount?: string): QrCardWords => ({ tag: "Binance Pay", ...(amount ? { amount } : {}), note: "Scan with the Binance app" });
