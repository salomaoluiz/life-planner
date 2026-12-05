import {
  type CurrencyCode,
  minorUnitDigits,
} from "@domain/entities/financial/Currency";

const MINUS = "−";
const MAX_DIGITS = 12;

export type AmountType = "EXPENSE" | "INCOME";

// The symbol alone ("R$", "$"), for the subtitle that names the currency once.
export function currencySymbol(
  localeTag: string,
  currency: CurrencyCode,
): string {
  return (
    new Intl.NumberFormat(numberLocale(localeTag), {
      currency,
      style: "currency",
    })
      .formatToParts(0)
      .find((part) => part.type === "currency")?.value ?? currency
  );
}

export function formatAmount(
  cents: number,
  localeTag: string,
  currency: CurrencyCode,
  type?: AmountType,
): string {
  const locale = numberLocale(localeTag);
  const absolute = type ? Math.abs(cents) : cents;
  const formatted = new Intl.NumberFormat(locale, {
    currency,
    style: "currency",
  })
    .format(absolute / 10 ** minorUnitDigits(currency))
    .replace(/\s/g, " ");

  if (!type || cents === 0) {
    return formatted;
  }

  return `${type === "EXPENSE" ? MINUS : "+"} ${formatted}`;
}

// Fix-7: the figure without the currency symbol (a compact table names the currency once).
export function formatPlainAmount(
  cents: number,
  localeTag: string,
  currency: CurrencyCode,
): string {
  return new Intl.NumberFormat(numberLocale(localeTag), {
    currency,
    style: "currency",
  })
    .formatToParts(cents / 10 ** minorUnitDigits(currency))
    .filter((part) => part.type !== "currency")
    .map((part) => part.value)
    .join("")
    .replace(/\s/g, " ")
    .trim();
}

// The language only picks the number format; the currency is data (spec 040).
export function numberLocale(localeTag: string): "en-US" | "pt-BR" {
  return localeTag.toLowerCase().startsWith("pt") ? "pt-BR" : "en-US";
}

export function parseCents(text: string): number {
  const digits = text.replace(/\D/g, "").slice(0, MAX_DIGITS);

  return digits ? Number(digits) : 0;
}
