// Supported ISO 4217 codes (spec 040): mirrors the backend list. The app language never decides the currency.
export const SUPPORTED_CURRENCIES = [
  "BRL",
  "USD",
  "EUR",
  "GBP",
  "ARS",
  "CLP",
  "UYU",
  "MXN",
  "CAD",
  "CHF",
  "JPY",
] as const;

// Investment keeps its own (shorter) list: the API only accepts these for assets (spec 145).
export const INVESTMENT_CURRENCIES = ["BRL", "USD", "EUR"] as const;

export type CurrencyCode = (typeof SUPPORTED_CURRENCIES)[number];

export const DEFAULT_CURRENCY: CurrencyCode = "BRL";

// Spec 145 FR 15: ISO 4217 exponents. Money integers are in the minor units of their currency (JPY and CLP have none).
const ZERO_DECIMAL_CURRENCIES: string[] = ["JPY", "CLP"];

export function minorUnitDigits(currency: string): number {
  return ZERO_DECIMAL_CURRENCIES.includes(currency) ? 0 : 2;
}

// Older API responses carry no currency: anything unknown reads as the default.
export function toCurrencyCode(value: unknown): CurrencyCode {
  return (
    SUPPORTED_CURRENCIES.find((code) => code === value) ?? DEFAULT_CURRENCY
  );
}
