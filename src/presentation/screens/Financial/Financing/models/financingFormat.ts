import { formatAmount } from "@components/AmountText/formatAmount";
import {
  FinancingCurrentEntity,
  FinancingMode,
  FinancingRateUnit,
} from "@domain/entities/financial/FinancingEntity";
import { TranslationKeys } from "@presentation/i18n/types";

const MODE_KEYS: Record<FinancingMode, TranslationKeys> = {
  REDUCE_INSTALLMENT: "financial.financing.mode.reduceInstallment",
  REDUCE_TERM: "financial.financing.mode.reduceTerm",
};

interface StatusPill {
  labelKey: TranslationKeys;
  tone: "accent" | "expense" | "income" | "neutral" | "warning";
}

// Spec 167 FR 29: the status pill of the current month's installment.
function currentStatus(
  current: FinancingCurrentEntity | null,
): StatusPill | undefined {
  if (!current) {
    return undefined;
  }
  if (current.state === "RECORDED") {
    return { labelKey: "financial.financing.status.recorded", tone: "income" };
  }
  if (current.state === "OVERDUE") {
    return { labelKey: "financial.financing.status.overdue", tone: "expense" };
  }
  if (current.state === "DISCARDED") {
    return {
      labelKey: "financial.financing.status.discarded",
      tone: "neutral",
    };
  }

  return { labelKey: "financial.financing.status.toRecord", tone: "warning" };
}

function dateText(date: string, languageTag: string): string {
  return new Intl.DateTimeFormat(languageTag, { timeZone: "UTC" }).format(
    new Date(`${date}T00:00:00Z`),
  );
}

function financingDetailPath(id: string): string {
  return `/financial/financing/detail/${id}`;
}

function formatMoney(cents: number, languageTag: string): string {
  return formatAmount(cents, languageTag, "BRL");
}

// "10,5" / "0,8355": up to 4 decimals, the locale's separator, no trailing zeros.
function formatRate(value: number, languageTag: string): string {
  return new Intl.NumberFormat(languageTag, {
    maximumFractionDigits: 4,
  }).format(value);
}

function monthText(
  month: string,
  languageTag: string,
  withYear = false,
): string {
  const [year, value] = month.split("-").map(Number);

  return new Intl.DateTimeFormat(languageTag, {
    month: "long",
    ...(withYear ? { year: "numeric" } : {}),
  }).format(new Date(year, value - 1, 1));
}

// Accepts "10,5" and "10.5"; anything else is NaN.
function parseRate(text: string): number {
  const normalized = text.trim().replace(",", ".");

  return normalized === "" || !/^\d*\.?\d*$/.test(normalized)
    ? Number.NaN
    : Number(normalized);
}

function rateUnitKey(unit: FinancingRateUnit): TranslationKeys {
  return unit === "MONTH"
    ? "financial.financing.rate.perMonth"
    : "financial.financing.rate.perYear";
}

function shortMonthText(month: string, languageTag: string): string {
  const [year, value] = month.split("-").map(Number);

  return new Intl.DateTimeFormat(languageTag, {
    month: "short",
    year: "numeric",
  }).format(new Date(year, value - 1, 1));
}

export {
  currentStatus,
  dateText,
  financingDetailPath,
  formatMoney,
  formatRate,
  MODE_KEYS,
  monthText,
  parseRate,
  rateUnitKey,
  shortMonthText,
};
export type { StatusPill };
