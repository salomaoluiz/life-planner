import {
  AccountArchived,
  ApiBusinessError,
  BusinessError,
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
  InboxItemNotOpen,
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
  InvestmentRowUseOperation,
  InvestmentTooManyOccurrences,
  InvestmentUseConversionRoute,
  InvestmentUseFixedIncomeActions,
  MatrixAnswersIncomplete,
  MatrixRefused,
  QuoteRefreshTooSoon,
  QuoteSourceUnavailable,
  TickerClassMismatch,
  TickerExists,
  TickerNotFound,
} from "@domain/entities/errors";
import { InvestmentAssetClass } from "@domain/entities/investment/enums";

import handleFinancialApiError from "../../financial/financialApiError";

const NEGATIVE_POSITION = /negative on (\d{4}-\d{2}-\d{2})/;
const NO_POSITION = /no position on (\d{4}-\d{2}-\d{2})/;
const FRACTION_BREAKS = /removes the fraction sold on (\d{4}-\d{2}-\d{2})/;

const CONTRIBUTION_AFTER_MATURITY_MESSAGE =
  "A contribution cannot be dated after the maturity";
const ADJUSTMENT_OUT_OF_RANGE_MESSAGE =
  "The adjustment date must be between the first contribution and the maturity";
const REDEMPTION_BEFORE_FIRST_MESSAGE =
  "A redemption cannot be dated before the first contribution";
const MATURITY_BEFORE_FIRST_MESSAGE =
  "The maturity must be after the first contribution";
const GRACE_OUT_OF_RANGE_MESSAGE =
  "The grace period date must be between the first contribution and the maturity";
const FIRST_RATE_MESSAGE =
  "The first rate must start on or before the first contribution";
const RATE_REQUIRED_MESSAGE = "A calculated title needs at least one rate";
const RATE_EXISTS_MESSAGE = "There is already a rate starting on this date";
const NOT_CALCULATED_MESSAGE = "This asset is not a calculated title";
const NOT_FIXED_INCOME_MESSAGE = "Only fixed income assets can have terms";
const BRL_ONLY_MESSAGE = "Calculated titles are in BRL only";
const NO_CONTRIBUTION_MESSAGE =
  "Add a contribution before calculating this title";

const CHAIN_LOCKED = /from (.+) on (\d{4}-\d{2}-\d{2}) first/;
const CONVERTED_INTO = /converted into (.+)\. Delete the conversion/;
const LATER_OPERATIONS = /^(.+) has operations after (\d{4}-\d{2}-\d{2})\./;

function detailOf(error: ApiBusinessError, key: string): null | string {
  const value = (error.body?.details as Record<string, unknown> | undefined)?.[
    key
  ];

  return typeof value === "string" ? value : null;
}

function fixedIncomeByMessage(message: string): BusinessError | undefined {
  const byMessage: [string, () => BusinessError][] = [
    [
      CONTRIBUTION_AFTER_MATURITY_MESSAGE,
      () => new FixedIncomeContributionAfterMaturity(),
    ],
    [
      ADJUSTMENT_OUT_OF_RANGE_MESSAGE,
      () => new FixedIncomeAdjustmentOutOfRange(),
    ],
    [
      REDEMPTION_BEFORE_FIRST_MESSAGE,
      () => new FixedIncomeRedemptionBeforeFirst(),
    ],
    [MATURITY_BEFORE_FIRST_MESSAGE, () => new FixedIncomeMaturityBeforeFirst()],
    [GRACE_OUT_OF_RANGE_MESSAGE, () => new FixedIncomeGraceDateOutOfRange()],
    [FIRST_RATE_MESSAGE, () => new FixedIncomeFirstRateAfterFirst()],
    [RATE_REQUIRED_MESSAGE, () => new FixedIncomeRateRequired()],
    [NOT_CALCULATED_MESSAGE, () => new FixedIncomeNotCalculated()],
    [
      NOT_FIXED_INCOME_MESSAGE,
      () => new FixedIncomeTermsRefused("NOT_FIXED_INCOME"),
    ],
    [BRL_ONLY_MESSAGE, () => new FixedIncomeTermsRefused("BRL_ONLY")],
    [
      NO_CONTRIBUTION_MESSAGE,
      () => new FixedIncomeTermsRefused("CONTRIBUTION_REQUIRED"),
    ],
  ];

  return byMessage.find(([text]) => message.includes(text))?.[1]();
}

// Fix 18: the code of a calculated fixed income refusal (422, or 409 RATE_EXISTS) to its error, dates from `details`.
function fixedIncomeRefusal(
  error: ApiBusinessError,
): BusinessError | undefined {
  const code = error.body?.code;

  if (error.statusCode === 409) {
    return code === "RATE_EXISTS"
      ? new FixedIncomeRateExists(detailOf(error, "date"))
      : undefined;
  }
  if (error.statusCode !== 422) {
    return undefined;
  }

  switch (code) {
    case "ADJUSTMENT_OUT_OF_RANGE":
      return new FixedIncomeAdjustmentOutOfRange(
        detailOf(error, "firstContribution"),
        detailOf(error, "maturityDate"),
      );
    case "BRL_ONLY":
    case "CONTRIBUTION_REQUIRED":
    case "NOT_FIXED_INCOME":
      return new FixedIncomeTermsRefused(code);
    case "CONTRIBUTION_AFTER_MATURITY":
      return new FixedIncomeContributionAfterMaturity(
        detailOf(error, "maturityDate"),
      );
    case "FIRST_RATE_AFTER_FIRST_CONTRIBUTION":
      return new FixedIncomeFirstRateAfterFirst(
        detailOf(error, "firstContribution"),
      );
    case "GRACE_DATE_OUT_OF_RANGE":
      return new FixedIncomeGraceDateOutOfRange(
        detailOf(error, "firstContribution"),
        detailOf(error, "maturityDate"),
      );
    case "MATURITY_BEFORE_FIRST_CONTRIBUTION":
      return new FixedIncomeMaturityBeforeFirst(
        detailOf(error, "firstContribution"),
      );
    case "NOT_CALCULATED_TITLE":
      return new FixedIncomeNotCalculated();
    case "RATE_REQUIRED":
      return new FixedIncomeRateRequired();
    case "REDEMPTION_BEFORE_FIRST_CONTRIBUTION":
      return new FixedIncomeRedemptionBeforeFirst(
        detailOf(error, "firstContribution"),
      );
    case "REDEMPTION_TOO_LARGE": {
      const details = (error.body?.details ?? {}) as {
        availableNet?: number;
        date?: string;
      };

      return new InvestmentRedemptionTooLarge({
        availableNet: details.availableNet,
        date: details.date,
      });
    }
    default:
      return undefined;
  }
}

function handleInvestmentApiError(
  error: unknown,
  context: Record<string, unknown>,
  fields?: Record<string, unknown>,
): never {
  if (
    error instanceof ApiBusinessError &&
    error.statusCode === 403 &&
    error.message.includes("account you can't change")
  ) {
    throw new InvestmentAccountNotChangeable();
  }

  if (error instanceof ApiBusinessError) {
    const code = error.body?.code;

    // Spec 168: a closed GOAL item answers like the 165 inbox item of a transaction.
    if (
      (error.statusCode === 409 || error.statusCode === 422) &&
      code === "INBOX_ITEM_NOT_OPEN"
    ) {
      throw new InboxItemNotOpen();
    }

    // Spec 170 FR 10: a review with blank questions lists the ids that still need an answer.
    if (error.statusCode === 422 && code === "MATRIX_ANSWERS_INCOMPLETE") {
      const missing = (error.body.details as { missing?: unknown })?.missing;

      throw new MatrixAnswersIncomplete(
        Array.isArray(missing) ? (missing as string[]) : [],
      );
    }
    // Spec 142: the matrix rules answer a `MATRIX_*` code.
    if (
      (error.statusCode === 409 || error.statusCode === 422) &&
      typeof code === "string" &&
      code.startsWith("MATRIX_")
    ) {
      throw new MatrixRefused(code);
    }
    if (error.statusCode === 429 && code === "REFRESH_TOO_SOON") {
      throw new QuoteRefreshTooSoon(Number(error.body.retryAfterSeconds ?? 60));
    }
    if (error.statusCode === 503 && code === "QUOTE_SOURCE_UNAVAILABLE") {
      throw new QuoteSourceUnavailable();
    }
    if (error.statusCode === 422 && code === "TICKER_NOT_FOUND") {
      throw new TickerNotFound();
    }
    // Spec 111: a B3 ticker saved under the other B3 class.
    if (error.statusCode === 422 && code === "TICKER_CLASS_MISMATCH") {
      const expected = (error.body.details as { expectedClass?: string })
        ?.expectedClass;

      throw new TickerClassMismatch(
        expected === InvestmentAssetClass.BR_REIT
          ? InvestmentAssetClass.BR_REIT
          : InvestmentAssetClass.BR_STOCK,
      );
    }
    // Spec 107: the income rules answer a code (section 7).
    if (error.statusCode === 422 && code === "CURRENCY_MISMATCH") {
      throw new InvestmentCurrencyMismatch();
    }
    if (error.statusCode === 422 && code === "EXTERNALLY_LOCKED") {
      throw new InvestmentIncomeLocked();
    }
    if (error.statusCode === 422 && code === "INCOME_INCOMPLETE") {
      throw new InvestmentIncomeIncomplete(
        Array.isArray(error.body.missing)
          ? (error.body.missing as string[])
          : [],
      );
    }
    // Spec 115: the series rules answer a code with `details`.
    if (error.statusCode === 422 && code === "NO_POSITION_AT_START") {
      const first = (error.body.details as { firstBuyDate?: null | string })
        ?.firstBuyDate;

      throw new InvestmentNoPositionAtStart(first ?? null);
    }
    if (error.statusCode === 422 && code === "TOO_MANY_OCCURRENCES") {
      const details = error.body.details as { count?: number; max?: number };

      throw new InvestmentTooManyOccurrences(
        Number(details?.count ?? 0),
        Number(details?.max ?? 600),
      );
    }
    if (error.statusCode === 409 && code === "ALREADY_RECEIVED") {
      throw new InvestmentIncomeReceived();
    }
    // Spec 112 section 7: the conversion rules answer a code, or the date list of the later operations.
    if (error.statusCode === 422 && code === "CONVERSION_CHAIN_LOCKED") {
      const locked = CHAIN_LOCKED.exec(String(error.message));

      throw new InvestmentConversionChainLocked(
        locked?.[1] ?? "",
        locked?.[2] ?? "",
      );
    }
    if (error.statusCode === 422 && code === "USE_CONVERSION_ROUTE") {
      throw new InvestmentUseConversionRoute();
    }
    // Fix 18: the calculated fixed income rules answer a code; it wins over the generic `details` branches below.
    const fixedIncome = fixedIncomeRefusal(error);

    if (fixedIncome) {
      throw fixedIncome;
    }
    if (error.statusCode === 422 && error.body?.details) {
      const later = laterOperations(error);

      if (later) {
        throw later;
      }
    }
    // Spec 108 section 7: a second sale of the same fraction.
    if (error.statusCode === 409 && code === "FRACTION_ALREADY_SOLD") {
      throw new InvestmentFractionAlreadySold();
    }
    // Spec 105 FR 20-21: the 422 carries `details` (availableNet of a redemption, or the date it stopped fitting).
    if (error.statusCode === 422 && error.body?.details) {
      const details = error.body.details as {
        availableNet?: number;
        date?: string;
      };

      if (
        typeof details.availableNet === "number" ||
        (typeof details.date === "string" &&
          String(error.message).includes("larger than the title"))
      ) {
        throw new InvestmentRedemptionTooLarge({
          availableNet: details.availableNet,
          date: details.date,
        });
      }
    }
  }

  return handleFinancialApiError(error, context, {
    conflict: (_details, body) =>
      isRateExists(body) ? new FixedIncomeRateExists() : new TickerExists(),
    fields,
    unprocessable: investmentUnprocessable,
  });
}

// The API answers the rule in the message (spec 102 section 7); an unknown 422 stays a generic error.
// The fix 18 messages below are the fallback for an API that does not send the code yet (FR 5): remove them once
// the back is deployed.
function investmentUnprocessable(message: string): BusinessError | undefined {
  const fixedIncome = fixedIncomeByMessage(message);

  if (fixedIncome) {
    return fixedIncome;
  }
  const negative = NEGATIVE_POSITION.exec(message);

  if (negative) {
    return new InvestmentNegativePosition(negative[1]);
  }
  const noPosition = NO_POSITION.exec(message);

  if (noPosition) {
    return new InvestmentNoPosition(noPosition[1]);
  }

  const fractionBreaks = FRACTION_BREAKS.exec(message);

  if (fractionBreaks) {
    return new InvestmentFractionBreaks(fractionBreaks[1]);
  }
  const converted = CONVERTED_INTO.exec(message);

  if (converted) {
    return new InvestmentConvertedOrigin(converted[1]);
  }
  if (message.includes("can't receive a conversion")) {
    return new InvestmentArchivedDestination();
  }
  if (message.includes("Class and currency can't change")) {
    return new InvestmentClassLocked();
  }
  if (message.includes("Archived assets can't change")) {
    return new InvestmentArchived();
  }
  if (message.includes("Fees are higher than the sale value")) {
    return new InvestmentFeesAboveSale();
  }
  if (message.includes("Use the fixed income actions")) {
    return new InvestmentUseFixedIncomeActions();
  }
  if (message.includes("Edit this transaction through its investment")) {
    return new InvestmentRowUseOperation();
  }
  if (message.includes("Account is archived")) {
    return new AccountArchived();
  }
  if (message.includes("Account currency differs")) {
    return new FieldInvalid({ accountId: message });
  }

  return undefined;
}

// A 409 of a duplicated rate date: by code, or by the message of an API without the code (FR 5).
function isRateExists(body: Record<string, unknown>): boolean {
  return (
    body.code === "RATE_EXISTS" ||
    String(body.message ?? "").includes(RATE_EXISTS_MESSAGE)
  );
}

function laterOperations(error: ApiBusinessError) {
  const matched = LATER_OPERATIONS.exec(String(error.message));
  const operations = (
    error.body?.details as { operations?: { date: string }[] }
  )?.operations;

  if (!matched || !Array.isArray(operations)) {
    return undefined;
  }

  return new InvestmentConversionLaterOperations(
    matched[1],
    matched[2],
    operations.map((operation) => operation.date).sort(),
  );
}

export default handleInvestmentApiError;
