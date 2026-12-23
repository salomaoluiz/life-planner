import { formatAmount } from "@components/AmountText/formatAmount";
import {
  FinancingCurrentEntity,
  FinancingMode,
  FinancingPreviewEntity,
  FinancingRateUnit,
  FinancingScheduleRowEntity,
  FinancingSimulationEntity,
} from "@domain/entities/financial/FinancingEntity";
import { TranslationKeys } from "@presentation/i18n/types";

const MODE_KEYS: Record<FinancingMode, TranslationKeys> = {
  REDUCE_INSTALLMENT: "financial.financing.mode.reduceInstallment",
  REDUCE_TERM: "financial.financing.mode.reduceTerm",
};

// A translation key with its interpolation values (the helpers stay free of `t`).
interface FinancingText {
  key: TranslationKeys;
  params: Record<string, number | string>;
}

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

// Spec 171 FR 3: "87 parcelas · última em mar/2034 · amortização de R$ X subindo até R$ Y".
function amountHint(
  preview: FinancingPreviewEntity,
  languageTag: string,
): FinancingText {
  return {
    key: "financial.financing.term.amountHint",
    params: {
      count: preview.installments,
      first: formatMoney(preview.amortizationFirst, languageTag),
      last: formatMoney(preview.amortizationNextToLast, languageTag),
      month: shortMonthText(preview.lastMonth, languageTag),
    },
  };
}

function dateText(date: string, languageTag: string): string {
  return new Intl.DateTimeFormat(languageTag, { timeZone: "UTC" }).format(
    new Date(`${date}T00:00:00Z`),
  );
}

// Spec 171 FR 9: what a typed amount other than the fixed installment does (record panel of the transaction modal).
// `simulation` is the "Amortizar" simulation of the extra (reduce term); without `nextAmortization` the amortization of
// the next month is estimated from the monthly rate (never more than a few cents off).
function fixedRecordText(params: {
  amountCents: number;
  languageTag: string;
  monthlyRate: number;
  next: FinancingScheduleRowEntity;
  simulation?: FinancingSimulationEntity;
}): FinancingText | undefined {
  const { amountCents, languageTag, monthlyRate, next, simulation } = params;
  const gap = amountCents - next.installment;

  if (amountCents <= 0 || gap === 0) {
    return undefined;
  }
  if (gap < 0) {
    return {
      key: "financial.financing.panel.shortFixed",
      params: {
        amortization: formatMoney(
          Math.max(0, next.amortization + gap),
          languageTag,
        ),
        amount: formatMoney(-gap, languageTag),
      },
    };
  }
  if (!simulation) {
    return undefined;
  }
  const estimated =
    simulation.nextInstallment -
    Math.round((simulation.balance * monthlyRate) / 100) -
    next.fees;

  return {
    key: "financial.financing.panel.extraFixed",
    params: {
      amortization: formatMoney(
        simulation.nextAmortization ?? Math.max(0, estimated),
        languageTag,
      ),
      amount: formatMoney(gap, languageTag),
      count: simulation.installments,
      month: monthText(nextMonth(next.month), languageTag),
    },
  };
}

function financingDetailPath(id: string): string {
  return `/financial/financing/detail/${id}`;
}

function formatMoney(cents: number, languageTag: string): string {
  return formatAmount(cents, languageTag, "BRL");
}

function nextMonth(month: string): string {
  const [year, value] = month.split("-").map(Number);
  const index = year * 12 + value;

  return `${String(Math.floor(index / 12)).padStart(4, "0")}-${String((index % 12) + 1).padStart(2, "0")}`;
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

// Spec 171 FR 14: the green note of the fixed-installment preview; undefined for SAC.
function sacComparisonText(
  preview: FinancingPreviewEntity,
  languageTag: string,
): FinancingText | undefined {
  if (!preview.sacComparison) {
    return undefined;
  }

  return {
    key: "financial.financing.form.sacComparison",
    params: {
      count: preview.installments,
      diff: formatMoney(
        Math.abs(preview.interestTotal - preview.sacComparison.interestTotal),
        languageTag,
      ),
      first: formatMoney(preview.sacComparison.firstInstallment, languageTag),
      interest: formatMoney(preview.sacComparison.interestTotal, languageTag),
      last: formatMoney(preview.lastInstallment, languageTag),
    },
  };
}

function shortMonthText(month: string, languageTag: string): string {
  const [year, value] = month.split("-").map(Number);

  return new Intl.DateTimeFormat(languageTag, {
    month: "short",
    year: "numeric",
  }).format(new Date(year, value - 1, 1));
}

export {
  amountHint,
  currentStatus,
  dateText,
  financingDetailPath,
  fixedRecordText,
  formatMoney,
  formatRate,
  MODE_KEYS,
  monthText,
  nextMonth,
  parseRate,
  rateUnitKey,
  sacComparisonText,
  shortMonthText,
};
export type { FinancingText, StatusPill };
