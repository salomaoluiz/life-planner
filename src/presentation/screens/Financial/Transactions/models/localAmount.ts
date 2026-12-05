import { minorUnitDigits } from "@domain/entities/financial/Currency";

const MAX_RATE = 100000;
const RATE_DECIMALS = 6;
const RATE_PATTERN = new RegExp(`^\\d{1,6}(\\.\\d{1,${RATE_DECIMALS}})?$`);

// Spec 145 rule 18: how far the real amount is from the estimate, in cents and percent (one decimal).
export function amountDifference(
  estimatedCents: number,
  realCents: number,
): { cents: number; percent: number } {
  const cents = realCents - estimatedCents;
  const percent =
    estimatedCents === 0 ? 0 : Math.round((cents / estimatedCents) * 1000) / 10;

  return { cents, percent };
}

// Spec 145 rule 10: value = round half up of originalAmount × fxRate in BRL cents. Scaled integers, never floats, the
// same math the API checks (`LOCAL_AMOUNT_MISMATCH`).
export function computeLocalValue(
  originalAmount: number,
  fxRate: string,
  originalCurrency: string,
): number {
  const [whole, fraction = ""] = fxRate.split(".");
  const numerator = BigInt(originalAmount) * BigInt(whole + fraction) * 100n;
  const denominator =
    BigInt(10 ** minorUnitDigits(originalCurrency)) *
    10n ** BigInt(fraction.length);

  return Number((numerator * 2n + denominator) / (denominator * 2n));
}

// The BRL paid per unit of the original currency ("value / originalAmount"), 4 decimals.
export function effectiveRate(
  realCents: number,
  originalAmount: number,
  originalCurrency: string,
): string {
  const perUnit =
    realCents /
    100 /
    (originalAmount / 10 ** minorUnitDigits(originalCurrency));

  return perUnit.toFixed(4);
}

// Spec 145 rule 10: "6,1234" and "6.1234" are the same rate; anything over 6 decimals, zero or above 100,000 is none.
export function normalizeRate(text: string): string | undefined {
  const normalized = text.trim().replace(",", ".");

  if (!RATE_PATTERN.test(normalized)) {
    return undefined;
  }

  const numeric = Number(normalized);

  return numeric > 0 && numeric <= MAX_RATE ? normalized : undefined;
}

// The rate as the field shows it: the language only picks the decimal separator.
export function rateText(rate: string, languageTag: string): string {
  const trimmed = trimRate(rate);

  return languageTag.toLowerCase().startsWith("pt")
    ? trimmed.replace(".", ",")
    : trimmed;
}

// "6.123400" → "6.1234" (the API sends 6 decimals; the field shows the significant ones).
export function trimRate(rate: string): string {
  return rate.includes(".") ? rate.replace(/0+$/, "").replace(/\.$/, "") : rate;
}
