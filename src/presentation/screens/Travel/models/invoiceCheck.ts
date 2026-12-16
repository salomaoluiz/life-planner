import { ClosingRow } from "@domain/entities/travel/TripClosingEntities";

// Spec 163 FR 26: the live preview of the invoice check, mirroring the server `InvoiceCheck` (the server result wins).
// Money is in integer minor units, the IOF in basis points, rounding is half up per row.
const ZERO_DECIMAL = ["CLP", "JPY"];
const RATE_DECIMALS = 6;
const BP = 10000;

export interface CheckedRows {
  base: number;
  difference: number;
  differenceBp: number;
  effectiveRate: null | string;
  estimated: number;
  iof: number;
  real: number;
}

export type CheckMode = "RATE" | "ROWS";

export function baseFromRate(
  originalAmount: number,
  currency: string,
  rate: string,
): number {
  const [whole, fraction = ""] = rate.split(".");
  const digits = fraction.length;
  const scaled = BigInt(whole + fraction);
  const numerator = BigInt(originalAmount) * scaled * 100n;
  const denominator = BigInt(factorOf(currency)) * 10n ** BigInt(digits);

  return Number((numerator * 2n + denominator) / (denominator * 2n));
}

export function iofFor(base: number, iofBp: number): number {
  return Math.floor((base * iofBp * 2 + BP) / (2 * BP));
}

export function isValidRate(text: string): boolean {
  return (
    /^\d{1,6}([.,]\d{1,6})?$/.test(text) && Number(text.replace(",", ".")) > 0
  );
}

export function normalizeRate(text: string): string {
  return text.replace(",", ".");
}

// "3,5" / "3.50" typed by the user to basis points (0..2000), null when it is not a number.
export function parseIofBp(text: string): null | number {
  const value = Number(text.replace(",", "."));

  if (!Number.isFinite(value) || value < 0 || value > 20) {
    return null;
  }

  return Math.round(value * 100);
}

// The base of every row for the chosen mode; `typed` holds the BRL cents typed per row id (mode ROWS).
export function rowBases(
  rows: ClosingRow[],
  mode: CheckMode,
  rate: string,
  typed: Record<string, number | undefined>,
): Record<string, number> {
  return Object.fromEntries(
    rows.map((row) => [
      row.id,
      mode === "RATE" && row.originalAmount !== null && isValidRate(rate)
        ? baseFromRate(
            row.originalAmount,
            row.originalCurrency ?? "BRL",
            normalizeRate(rate),
          )
        : (typed[row.id] ?? row.value),
    ]),
  );
}

export function totalsOf(
  rows: ClosingRow[],
  bases: Record<string, number>,
  iofBp: number,
): CheckedRows {
  const estimated = rows.reduce((sum, row) => sum + row.value, 0);
  const base = rows.reduce((sum, row) => sum + (bases[row.id] ?? 0), 0);
  const iof = rows.reduce(
    (sum, row) =>
      sum + (row.invoicePaid ? 0 : iofFor(bases[row.id] ?? 0, iofBp)),
    0,
  );
  const real = rows.reduce(
    (sum, row) =>
      sum +
      (row.invoicePaid
        ? row.value
        : (bases[row.id] ?? 0) + iofFor(bases[row.id] ?? 0, iofBp)),
    0,
  );
  const original = rows.reduce(
    (sum, row) => sum + (row.originalAmount ?? 0),
    0,
  );
  const currency = rows.find((row) => row.originalCurrency)?.originalCurrency;

  return {
    base,
    difference: real - estimated,
    differenceBp:
      estimated === 0 ? 0 : Math.round(((real - estimated) / estimated) * BP),
    effectiveRate:
      original > 0 && currency
        ? (real / 100 / (original / factorOf(currency))).toFixed(RATE_DECIMALS)
        : null,
    estimated,
    iof,
    real,
  };
}

function factorOf(currency: string): number {
  return ZERO_DECIMAL.includes(currency) ? 1 : 100;
}
