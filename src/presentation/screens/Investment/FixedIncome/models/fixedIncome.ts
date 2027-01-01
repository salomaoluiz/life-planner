import { numberLocale } from "@components/AmountText/formatAmount";
import {
  InvestmentFixedIncomeLiquidity,
  InvestmentFixedIncomeProduct,
  InvestmentFixedIncomeRateMode,
  InvestmentOperationType,
  TAX_EXEMPT_PRODUCTS,
} from "@domain/entities/investment/enums";
import {
  InvestmentFixedIncome,
  InvestmentFixedIncomeRate,
  InvestmentMarketIndexes,
  InvestmentOperation,
} from "@domain/entities/investment/InvestmentEntities";
import { FixedIncomeRateParams } from "@domain/repositories/investment";
import { TranslationKeys } from "@presentation/i18n/types";
import { parseDecimal, ZERO } from "@utils/decimal";

// List chips (spec 105 FR 33): the maturity and the liquidity; the grace period uses the warning tone.
interface FixedIncomeChip {
  key: TranslationKeys;
  params: Record<string, string>;
  tone: "default" | "income" | "warning";
}

// Fix 18 FR 7: the dates the API accepts for a calculated title, from the detail the modal already loads.
interface FixedIncomeDateRange {
  firstContribution?: Date;
  // The title matured before today: the modals say so and limit the date to the maturity.
  isMatured: boolean;
  maturityDate?: Date;
  // A contribution or adjustment is refused after the maturity: min(today, maturity).
  maxContribution: Date;
  // The first day a new maturity can be: the day after the first contribution.
  minMaturity?: Date;
}

// The warning of a redemption date (FR 23): only AT_MATURITY before maturity and GRACE_PERIOD before its date.
type LiquidityWarning = "AT_MATURITY" | "GRACE_PERIOD";

// What the owner types, as text; the datasource normalizes "14,90" -> "14.9" before the call.
interface RateFormState {
  annualRate: string;
  cdiPercent: string;
  mode: InvestmentFixedIncomeRateMode;
  spread: string;
}

function chipsOf(
  fixedIncome: InvestmentFixedIncome,
  formatDate: (day: string) => string,
): FixedIncomeChip[] {
  const chips: FixedIncomeChip[] = [
    {
      key: "investment.fixedIncome.chipMaturity",
      params: { date: formatDate(fixedIncome.maturityDate) },
      tone: "default",
    },
  ];

  switch (fixedIncome.liquidity) {
    case InvestmentFixedIncomeLiquidity.AT_MATURITY:
      chips.push({
        key: "investment.fixedIncome.liquidity.AT_MATURITY",
        params: {},
        tone: "default",
      });
      break;
    case InvestmentFixedIncomeLiquidity.DAILY:
      chips.push({
        key: "investment.fixedIncome.liquidity.DAILY",
        params: {},
        tone: "income",
      });
      break;
    case InvestmentFixedIncomeLiquidity.GRACE_PERIOD:
      chips.push({
        key: "investment.fixedIncome.chipGrace",
        params: { date: formatDate(fixedIncome.liquidityDate ?? "") },
        tone: "warning",
      });
      break;
  }

  return chips;
}

function dayToLocalDate(day: string): Date {
  const [year, month, date] = day.split("-").map(Number);

  return new Date(year, month - 1, date);
}

// Spec 105 FR 2: the switch is pre-filled by the product; the owner can change it.
function defaultTaxExempt(product: InvestmentFixedIncomeProduct): boolean {
  return TAX_EXEMPT_PRODUCTS.includes(product);
}

function emptyRateForm(
  mode: InvestmentFixedIncomeRateMode = InvestmentFixedIncomeRateMode.CDI_PERCENT,
): RateFormState {
  return { annualRate: "", cdiPercent: "", mode, spread: "" };
}

function fixedIncomeDateRange(
  fixedIncome: InvestmentFixedIncome | null,
  operations: InvestmentOperation[],
  today: Date,
): FixedIncomeDateRange {
  const todayStart = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate(),
  );
  const buys = operations
    .filter((operation) => operation.type === InvestmentOperationType.BUY)
    .map((operation) => operation.date)
    .sort();
  const first = buys[0] ? dayToLocalDate(buys[0]) : undefined;
  const maturity = fixedIncome
    ? dayToLocalDate(fixedIncome.maturityDate)
    : undefined;
  const isMatured = !!maturity && maturity.getTime() < todayStart.getTime();

  return {
    firstContribution: first,
    isMatured,
    maturityDate: maturity,
    maxContribution: maturity && isMatured ? maturity : todayStart,
    minMaturity: first
      ? new Date(first.getFullYear(), first.getMonth(), first.getDate() + 1)
      : undefined,
  };
}

// "0.225" -> "22,5": the rate of a lot as a percentage.
function fractionToPercent(fraction: string, localeTag: string): string {
  return new Intl.NumberFormat(numberLocale(localeTag), {
    maximumFractionDigits: 2,
  }).format(Number(fraction) * 100);
}

function isPositive(value: string): boolean {
  const parsed = parseDecimal(value);

  return parsed !== null && parsed > ZERO;
}

function isRateFormValid(form: RateFormState): boolean {
  return rateFieldsOf(form.mode).every((field) => isPositive(form[field]));
}

// The latest entry is the one the "Update rate" form pre-fills from.
function latestRate(
  fixedIncome: InvestmentFixedIncome,
): InvestmentFixedIncomeRate | undefined {
  return [...fixedIncome.rates].sort((a, b) =>
    b.startDate.localeCompare(a.startDate),
  )[0];
}

function liquidityWarningOf(
  fixedIncome: InvestmentFixedIncome,
  date: string,
): LiquidityWarning | null {
  if (
    fixedIncome.liquidity === InvestmentFixedIncomeLiquidity.AT_MATURITY &&
    date < fixedIncome.maturityDate
  ) {
    return "AT_MATURITY";
  }
  if (
    fixedIncome.liquidity === InvestmentFixedIncomeLiquidity.GRACE_PERIOD &&
    fixedIncome.liquidityDate &&
    date < fixedIncome.liquidityDate
  ) {
    return "GRACE_PERIOD";
  }

  return null;
}

// The IR/IOF text of a lot row: "293 days · IR 20%", "15 days · IR 22.5% · IOF 50%".
function lotTaxesKey(taxExempt: boolean, iofRate: string): TranslationKeys {
  const hasIof = Number(iofRate) > 0;

  if (taxExempt) {
    return hasIof
      ? "investment.fixedIncome.lotTaxesExemptIof"
      : "investment.fixedIncome.lotTaxesExempt";
  }

  return hasIof
    ? "investment.fixedIncome.lotTaxesIof"
    : "investment.fixedIncome.lotTaxes";
}

// "16.510000" -> "16,51" (pt-BR) / "16.51" (en-US): at most 2 places, no trailing zeros.
function percentText(value: null | string, localeTag: string): string {
  if (value === null) {
    return "—";
  }

  return new Intl.NumberFormat(numberLocale(localeTag), {
    maximumFractionDigits: 2,
  }).format(Number(value));
}

// The effective rate (% per year) the form shows while typing, from the stored index (spec 113 FR 23); the API
// derives and stores the real one. `null` while the form is invalid or the index is not stored yet.
function previewEffectiveRate(
  form: RateFormState,
  indexes?: InvestmentMarketIndexes | null,
): null | number {
  if (!isRateFormValid(form)) {
    return null;
  }

  function number(value: string): number {
    return Number(parseDecimal(value) ?? ZERO) / 1e8;
  }

  switch (form.mode) {
    case InvestmentFixedIncomeRateMode.CDI_PERCENT: {
      const daily = indexes?.cdi?.daily;

      return daily
        ? (Math.pow(
            1 + (Number(daily) / 100) * (number(form.cdiPercent) / 100),
            252,
          ) -
            1) *
            100
        : null;
    }
    case InvestmentFixedIncomeRateMode.IPCA_PLUS: {
      const expected = indexes?.ipca?.expected12m;

      return expected
        ? ((1 + Number(expected) / 100) * (1 + number(form.spread) / 100) - 1) *
            100
        : null;
    }
    case InvestmentFixedIncomeRateMode.PREFIXED:
      return number(form.annualRate);
  }
}

// The entry of the history tab: the typed rate and what it became.
function rateEntry(
  rate: InvestmentFixedIncomeRate,
  localeTag: string,
): { key: TranslationKeys; params: Record<string, string> } {
  const effective = percentText(rate.effectiveRate, localeTag);
  function pct(value: null | string): string {
    return percentText(value, localeTag);
  }

  switch (rate.mode) {
    case InvestmentFixedIncomeRateMode.CDI_PERCENT:
      return {
        key: "investment.fixedIncome.rateEntryCdi",
        params: { effective, percent: pct(rate.cdiPercent) },
      };
    case InvestmentFixedIncomeRateMode.IPCA_PLUS:
      return {
        key: "investment.fixedIncome.rateEntryIpca",
        params: { effective, spread: pct(rate.spread) },
      };
    case InvestmentFixedIncomeRateMode.PREFIXED:
      return {
        key: "investment.fixedIncome.rateEntryPrefixed",
        params: { effective, rate: pct(rate.annualRate) },
      };
  }
}

// Which fields the mode needs, in the order they are shown.
function rateFieldsOf(
  mode: InvestmentFixedIncomeRateMode,
): (keyof Omit<RateFormState, "mode">)[] {
  switch (mode) {
    case InvestmentFixedIncomeRateMode.CDI_PERCENT:
      return ["cdiPercent"];
    case InvestmentFixedIncomeRateMode.IPCA_PLUS:
      return ["spread"];
    case InvestmentFixedIncomeRateMode.PREFIXED:
      return ["annualRate"];
  }
}

// The update form pre-fills the mode and the percent of the latest entry (spec 105 FR 9).
function rateFormFrom(rate: InvestmentFixedIncomeRate): RateFormState {
  return {
    annualRate: rate.annualRate ?? "",
    cdiPercent: rate.cdiPercent ?? "",
    mode: rate.mode,
    spread: rate.spread ?? "",
  };
}

// "110% do CDI (CDI 14,90% hoje)", "IPCA + 6,2%", "13,5% a.a. prefixado".
function rateSummary(
  rate: Pick<
    InvestmentFixedIncomeRate,
    "annualRate" | "cdiPercent" | "mode" | "spread"
  >,
  localeTag: string,
  cdiAnnual?: null | string,
): { key: TranslationKeys; params: Record<string, string> } {
  function pct(value: null | string): string {
    return percentText(value, localeTag);
  }

  switch (rate.mode) {
    case InvestmentFixedIncomeRateMode.CDI_PERCENT:
      return cdiAnnual
        ? {
            key: "investment.fixedIncome.rateLineCdi",
            params: { index: pct(cdiAnnual), percent: pct(rate.cdiPercent) },
          }
        : {
            key: "investment.fixedIncome.rateLineCdiNoIndex",
            params: { percent: pct(rate.cdiPercent) },
          };
    case InvestmentFixedIncomeRateMode.IPCA_PLUS:
      return {
        key: "investment.fixedIncome.rateLineIpca",
        params: { spread: pct(rate.spread) },
      };
    case InvestmentFixedIncomeRateMode.PREFIXED:
      return {
        key: "investment.fixedIncome.rateLinePrefixed",
        params: { rate: pct(rate.annualRate) },
      };
  }
}

function toRateParams(
  form: RateFormState,
  startDate?: string,
): FixedIncomeRateParams {
  return {
    annualRate: form.annualRate,
    cdiPercent: form.cdiPercent,
    mode: form.mode,
    spread: form.spread,
    startDate,
  };
}

export type {
  FixedIncomeChip,
  FixedIncomeDateRange,
  LiquidityWarning,
  RateFormState,
};
export {
  chipsOf,
  defaultTaxExempt,
  emptyRateForm,
  fixedIncomeDateRange,
  fractionToPercent,
  isRateFormValid,
  latestRate,
  liquidityWarningOf,
  lotTaxesKey,
  percentText,
  previewEffectiveRate,
  rateEntry,
  rateFieldsOf,
  rateFormFrom,
  rateSummary,
  toRateParams,
};
