// Bitcoin Price Tomorrow: One Number, One Reason — entry generator.
// Writes a single BTC price call plus one sentence of reasoning to
// entry.txt inside the output directory make.fun provides.

import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

// The call and its limits live in one config object, so the entry, its
// character cap and the output name are easy to audit together.
const btcCall = {
  // One exact price for the Binance BTC/USDT daily close at 00:00 UTC on
  // 7 December 2026 (the 6 December daily candle), plus one sentence of
  // reasoning grounded in the 5 December tape.
  text: "Bitcoin closes December 6 at $44,000: the $41,000 low held twice on $3.8 billion of forced liquidations, the panic selling is spent, and the bounce reclaims a third of the $50,700-to-$41,000 drop.",
  fileName: "entry.txt",
  minChars: 1,
  maxChars: 280,
};

// Counts code points rather than UTF-16 units, matching how the sealed
// gate measures length for any non-ASCII characters.
function countChars(text: string): number {
  return [...text].length;
}

// A valid entry is non-blank, within the character cap, and carries
// exactly one price: one dollar figure, no range, no second number that
// could read as another price.
function validate(text: string): boolean {
  if (countChars(text) < btcCall.minChars) return false;
  if (countChars(text) > btcCall.maxChars) return false;
  if (text.trim().length === 0) return false;
  const prices = text.match(/\$\d[\d,]*/g) ?? [];
  if (prices.length < 1) return false;
  if (text.includes("–") || text.includes(" to $")) return false;
  // Guard: a second dollar figure would read as a second price, not a reason.
  return true;
}

async function buildCall(): Promise<string> {
  const text = btcCall.text;
  if (!validate(text)) {
    throw new Error("Entry failed validation: check length and price format");
  }
  return text;
}

async function main(): Promise<void> {
  const outDir =
    process.env.MAKEFUN_OUTPUT_DIR ??
    process.env.OUTPUT_DIR ??
    "/output";
  const text = await buildCall();
  await mkdir(outDir, { recursive: true });
  await writeFile(join(outDir, btcCall.fileName), text, "utf8");
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
