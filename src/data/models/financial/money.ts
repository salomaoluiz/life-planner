import { FieldInvalid } from "@domain/entities/errors";
import { minorUnitDigits } from "@domain/entities/financial/Currency";

const CENTS = 100;
const DECIMAL_TEXT = /^\d+(\.\d{1,2})?$/;
const SIGNED_DECIMAL_TEXT = /^-?\d+(\.\d{1,2})?$/;

function centsToDecimal(cents: number): number {
  return cents / CENTS;
}

function centsToDecimalString(cents: number): string {
  return (cents / CENTS).toFixed(2);
}

function decimalStringToCents(value: string): number {
  // Both "234,90" and "234.90" are accepted; thousands separators are not.
  const normalized = value.trim().replace(",", ".");

  if (!DECIMAL_TEXT.test(normalized)) {
    throw new FieldInvalid({ value });
  }

  const cents = Math.round(Number(normalized) * CENTS);

  // Transaction values are strictly positive: "0" never needs a round trip to be rejected.
  if (cents <= 0) {
    throw new FieldInvalid({ value });
  }

  return cents;
}

// Both "38,50" and "38.50" are accepted; more decimals than the currency has are refused. Strictly positive.
function decimalStringToMinor(value: string, currency: string): number {
  const digits = minorUnitDigits(currency);
  const normalized = value.trim().replace(",", ".");
  const pattern =
    digits === 0 ? /^\d+$/ : new RegExp(`^\\d+(\\.\\d{1,${digits}})?$`);

  if (!pattern.test(normalized)) {
    throw new FieldInvalid({ value });
  }

  const minor = Math.round(Number(normalized) * 10 ** digits);

  if (minor <= 0) {
    throw new FieldInvalid({ value });
  }

  return minor;
}

function decimalToCents(value: number): number {
  return Math.round(value * CENTS);
}

// Spec 145 FR 15: amounts in the minor units of a currency (BRL/USD/EUR cents, JPY and CLP whole units).
function minorToDecimalString(minor: number, currency: string): string {
  const digits = minorUnitDigits(currency);

  return (minor / 10 ** digits).toFixed(digits);
}

// Spec 119: the "Desconto/ajuste" part of a split may be negative (a discount); only zero is refused.
function signedDecimalStringToCents(value: string): number {
  const normalized = value.trim().replace(",", ".");

  if (!SIGNED_DECIMAL_TEXT.test(normalized)) {
    throw new FieldInvalid({ value });
  }

  const cents = Math.round(Number(normalized) * CENTS);

  if (cents === 0) {
    throw new FieldInvalid({ value });
  }

  return cents;
}

export {
  centsToDecimal,
  centsToDecimalString,
  decimalStringToCents,
  decimalStringToMinor,
  decimalToCents,
  minorToDecimalString,
  signedDecimalStringToCents,
};
