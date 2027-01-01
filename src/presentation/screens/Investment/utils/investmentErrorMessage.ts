import {
  FamilyArchived,
  FieldInvalid,
  FixedIncomeAdjustmentOutOfRange,
  FixedIncomeContributionAfterMaturity,
  FixedIncomeFirstRateAfterFirst,
  FixedIncomeGraceDateOutOfRange,
  FixedIncomeMaturityBeforeFirst,
  FixedIncomeNotCalculated,
  FixedIncomeRateExists,
  FixedIncomeRateRequired,
  FixedIncomeRedemptionBeforeFirst,
  FixedIncomeTermsRefused,
  InvestmentAccountNotChangeable,
  InvestmentArchived,
  InvestmentArchivedDestination,
  InvestmentClassLocked,
  InvestmentConversionChainLocked,
  InvestmentConversionLaterOperations,
  InvestmentConvertedOrigin,
  InvestmentCurrencyMismatch,
  InvestmentFeesAboveSale,
  InvestmentFractionAlreadySold,
  InvestmentFractionBreaks,
  InvestmentIncomeIncomplete,
  InvestmentIncomeLocked,
  InvestmentIncomeReceived,
  InvestmentNegativePosition,
  InvestmentNoPosition,
  InvestmentNoPositionAtStart,
  InvestmentRedemptionTooLarge,
  InvestmentTooManyOccurrences,
  InvestmentUseConversionRoute,
  InvestmentUseFixedIncomeActions,
  MatrixRefused,
  QuoteRefreshTooSoon,
  QuoteSourceUnavailable,
  TickerClassMismatch,
  TickerExists,
  TickerNotFound,
} from "@domain/entities/errors";
import translate from "@presentation/i18n/translate";
import { TranslationKeys } from "@presentation/i18n/types";
import { getFinancialErrorMessageKey } from "@screens/Financial/utils/financialErrorMessage";

export interface InvestmentErrorMessage {
  key: TranslationKeys;
  params?: Record<string, string>;
}

const FIELD_LABELS = [
  "accountId",
  "amountPerUnit",
  "categoryId",
  "date",
  "description",
  "exDate",
  "netAmount",
  "notes",
  "paymentDate",
  "quantity",
  "status",
  "type",
  "value",
] as const;

// Fix-6: a refused field with a form label reads "Check the field: Account"; a field the form does not have is a
// client/contract bug, so the user is told to update the app and the raw names are shown for the report.
function fieldInvalidMessage(error: FieldInvalid): InvestmentErrorMessage {
  const known = error.fields.every((field) =>
    (FIELD_LABELS as readonly string[]).includes(field),
  );

  if (error.fields.length > 0 && known) {
    return {
      key: "common.errors.fieldInvalid",
      params: {
        fields: error.fields
          .map((field) =>
            translate(`common.errors.fieldLabels.${field}` as TranslationKeys),
          )
          .join(", "),
      },
    };
  }

  return error.fields.length > 0
    ? {
        key: "common.errors.fieldUnknown",
        params: { fields: error.fields.join(", ") },
      }
    : { key: "investment.errors.generic" };
}

const FIXED_INCOME_ERRORS = "investment.fixedIncome.errors";

function datedKey(
  base: string,
  params: Record<string, null | string>,
  formatDate: (day: string) => string,
): InvestmentErrorMessage {
  const formatted: Record<string, string> = {};

  for (const [name, value] of Object.entries(params)) {
    if (!value) {
      return { key: `${FIXED_INCOME_ERRORS}.${base}NoDate` as TranslationKeys };
    }
    formatted[name] = formatDate(value);
  }

  return {
    key: `${FIXED_INCOME_ERRORS}.${base}` as TranslationKeys,
    params: formatted,
  };
}

function fixedIncomeMessage(
  error: unknown,
  formatDate: (day: string) => string,
): InvestmentErrorMessage | undefined {
  if (error instanceof FixedIncomeContributionAfterMaturity) {
    return datedKey(
      "contributionAfterMaturity",
      { date: error.maturityDate },
      formatDate,
    );
  }
  if (error instanceof FixedIncomeAdjustmentOutOfRange) {
    return datedKey(
      "adjustmentOutOfRange",
      { first: error.firstContribution, maturity: error.maturityDate },
      formatDate,
    );
  }
  if (error instanceof FixedIncomeRedemptionBeforeFirst) {
    return datedKey(
      "redemptionBeforeFirst",
      { date: error.firstContribution },
      formatDate,
    );
  }
  if (error instanceof FixedIncomeMaturityBeforeFirst) {
    return datedKey(
      "maturityBeforeFirst",
      { date: error.firstContribution },
      formatDate,
    );
  }
  if (error instanceof FixedIncomeGraceDateOutOfRange) {
    return datedKey(
      "graceDateOutOfRange",
      { first: error.firstContribution, maturity: error.maturityDate },
      formatDate,
    );
  }
  if (error instanceof FixedIncomeFirstRateAfterFirst) {
    return datedKey(
      "firstRateAfterFirst",
      { date: error.firstContribution },
      formatDate,
    );
  }
  if (error instanceof FixedIncomeRateExists) {
    return datedKey("rateExists", { date: error.date }, formatDate);
  }
  if (error instanceof FixedIncomeRateRequired) {
    return { key: "investment.fixedIncome.errors.rateRequired" };
  }
  if (error instanceof FixedIncomeNotCalculated) {
    return { key: "investment.fixedIncome.errors.notCalculated" };
  }
  if (error instanceof FixedIncomeTermsRefused) {
    return {
      key: TERMS_REFUSED_KEYS[error.reason],
    };
  }

  return undefined;
}

const TERMS_REFUSED_KEYS: Record<
  FixedIncomeTermsRefused["reason"],
  TranslationKeys
> = {
  BRL_ONLY: "investment.fixedIncome.errors.termsRefused.brlOnly",
  CONTRIBUTION_REQUIRED:
    "investment.fixedIncome.errors.termsRefused.contributionRequired",
  NOT_FIXED_INCOME: "investment.fixedIncome.errors.termsRefused.notFixedIncome",
};

// The copy of an investment write failure (spec 102); a financial error falls back to its own message,
// anything else is the generic one. `undefined` means no error.
function getInvestmentErrorMessage(
  error: unknown,
  formatDate: (day: string) => string = (day) => day,
): InvestmentErrorMessage | undefined {
  if (!error) {
    return undefined;
  }

  if (error instanceof FieldInvalid) {
    return fieldInvalidMessage(error);
  }

  if (error instanceof InvestmentNegativePosition) {
    return {
      key: "investment.errors.negativePosition",
      params: { date: formatDate(error.date) },
    };
  }

  // Spec 115 FR 12, 16: the series rules name the first buy date and the limit.
  if (error instanceof InvestmentNoPositionAtStart) {
    return error.firstBuyDate
      ? {
          key: "investment.income.noPositionAtStart",
          params: { firstBuy: formatDate(error.firstBuyDate) },
        }
      : { key: "investment.income.noPositionAtStartNoBuy" };
  }
  if (error instanceof InvestmentTooManyOccurrences) {
    return {
      key: "investment.income.seriesTooMany",
      params: { count: String(error.count), max: String(error.max) },
    };
  }

  // Spec 108 section 8: the 422 errors of the event rules name the date they stopped fitting.
  if (error instanceof InvestmentNoPosition) {
    return {
      key: "investment.event.noPosition",
      params: { date: formatDate(error.date) },
    };
  }
  if (error instanceof InvestmentFractionBreaks) {
    return {
      key: "investment.event.fractionBreaks",
      params: { date: formatDate(error.date) },
    };
  }

  // Spec 112 section 8: the conversion rules name the ticker and the date they stopped fitting.
  if (error instanceof InvestmentConversionChainLocked) {
    return {
      key: "investment.conversion.errors.chainLocked",
      params: { date: formatDate(error.date), ticker: error.ticker },
    };
  }
  if (error instanceof InvestmentConversionLaterOperations) {
    return {
      key: "investment.conversion.errors.laterOperations",
      params: {
        date: formatDate(error.date),
        dates: error.dates.map((day) => formatDate(day)).join(", "),
        ticker: error.ticker,
      },
    };
  }
  if (error instanceof InvestmentConvertedOrigin) {
    return {
      key: "investment.conversion.errors.convertedOrigin",
      params: { ticker: error.ticker },
    };
  }

  // Spec 105 FR 21: an edit that makes a redemption larger than the title names the redemption date.
  if (error instanceof InvestmentRedemptionTooLarge) {
    return {
      key: "investment.fixedIncome.errors.redemptionTooLarge",
      params: { date: formatDate(error.date ?? "") },
    };
  }

  // Fix 18: the calculated fixed income rules name the dates when the API sent them (else the `NoDate` copy).
  const fixedIncome = fixedIncomeMessage(error, formatDate);

  if (fixedIncome) {
    return fixedIncome;
  }

  // Spec 111: the copy names the ticker, which only the form knows, so the caller adds it as `ticker`.
  if (error instanceof TickerClassMismatch) {
    return {
      key: `investment.ticker.classMismatch.${error.expectedClass}` as TranslationKeys,
    };
  }

  // Spec 142: each `MATRIX_*` code has its own copy.
  if (error instanceof MatrixRefused) {
    return {
      key: `investment.matrix.errors.${error.matrixCode}` as TranslationKeys,
    };
  }

  const direct: [new (...args: never[]) => unknown, TranslationKeys][] = [
    [InvestmentAccountNotChangeable, "investment.errors.accountNotChangeable"],
    [InvestmentArchived, "investment.errors.archived"],
    [
      InvestmentArchivedDestination,
      "investment.conversion.errors.archivedDestination",
    ],
    [InvestmentClassLocked, "investment.errors.classLocked"],
    [InvestmentCurrencyMismatch, "investment.income.errors.currencyMismatch"],
    [InvestmentFeesAboveSale, "investment.errors.feesAboveSale"],
    [InvestmentFractionAlreadySold, "investment.errors.fractionAlreadySold"],
    [InvestmentIncomeIncomplete, "investment.income.errors.incomplete"],
    [InvestmentIncomeLocked, "investment.income.errors.locked"],
    [InvestmentIncomeReceived, "investment.income.errors.received"],
    [InvestmentUseConversionRoute, "investment.conversion.errors.useRoute"],
    [
      InvestmentUseFixedIncomeActions,
      "investment.fixedIncome.errors.useActions",
    ],
    [QuoteRefreshTooSoon, "investment.errors.refreshTooSoon"],
    [QuoteSourceUnavailable, "investment.errors.sourceUnavailable"],
    [TickerExists, "investment.errors.tickerExists"],
    [TickerNotFound, "investment.errors.tickerNotFound"],
    [FamilyArchived, "family.errors.archived"],
  ];
  const match = direct.find(([errorClass]) => error instanceof errorClass);

  if (match) {
    return { key: match[1] };
  }

  return {
    key: getFinancialErrorMessageKey(error) ?? "investment.errors.generic",
  };
}

export default getInvestmentErrorMessage;
