import {
  AccountArchived,
  AccountHasTransactions,
  ActionRefused,
  ApiTokenLimit,
  ApiTokenOwnerArchived,
  CategoryArchived,
  CategoryHasPendingItems,
  CategoryHasTransactions,
  CategoryParentArchived,
  CreditCardArchived,
  CreditCardHasTransactions,
  FamilyArchived,
  FinanceRowExternallyLocked,
  FinancialNotFound,
  FinancialOwnerNotAllowed,
  FinancingRefused,
  GoalRefused,
  HasRefunds,
  InboxItemNotOpen,
  InstallmentPaid,
  InvoiceHasProjected,
  InvoiceIsPaid,
  InvoiceNotAvailable,
  InvoiceNotPayable,
  OverAmountDue,
  PrepaymentBlocksEdit,
  RecurrenceFrequencyBlocked,
  RecurrencePaidAfterEnd,
  RecurringFollowsDate,
  RecurringOwnerLocked,
  RefundOverPurchase,
  ReinvestmentInvalidAccount,
  ReinvestmentInvalidCategory,
  SeriesManagedByRoutine,
  SplitAdjustmentDuplicate,
  SplitCardExpenseOnly,
  SplitPartValueInvalid,
  SplitRowUseSplit,
  SplitSourceNotAllowed,
  SplitTooFewParts,
  SplitTooManyParts,
  SplitTotalMismatch,
  SplitTotalZero,
  StockPurchaseRowLocked,
  TagNameInUse,
  TransactionNotProjected,
  TransferAccountArchived,
  TransferAmountInRequired,
  TransferAmountMismatch,
  TransferDateInBeforeOut,
  TransferRowUseTransfer,
  TransferSameAccount,
} from "@domain/entities/errors";
import { TranslationKeys } from "@presentation/i18n/types";

// 006 business errors show their copy as a form-level error (or inside the ConfirmDialog);
// anything else is the generic message.
const FINANCING_REFUSED_KEYS: Record<
  FinancingRefused["reason"],
  TranslationKeys
> = {
  FINANCING_ACCOUNT_INVALID: "financial.financing.form.accountInvalid",
  FINANCING_CATEGORY_INVALID: "financial.financing.form.categoryInvalid",
  FINANCING_DATE_IN_FUTURE: "financial.financing.errors.future",
  FINANCING_INSTALLMENT_TOO_LOW: "financial.financing.errors.installmentTooLow",
  FINANCING_PAID_OFF: "financial.financing.errors.paidOff",
  FINANCING_TERM_INVALID: "financial.financing.form.termInvalid",
  UNKNOWN: "common.errors.generic",
};

const GOAL_REFUSED_KEYS: Record<GoalRefused["reason"], TranslationKeys> = {
  GOAL_DEADLINE_INVALID: "financial.goals.errors.deadline",
  GOAL_NAME_TAKEN: "financial.goals.errors.nameTaken",
  GOAL_ORIGIN_INVALID: "financial.goals.errors.origin",
  GOAL_ORIGIN_IS_SOURCE: "financial.goals.errors.originIsSource",
  GOAL_SOURCE_INVALID: "financial.goals.errors.source",
  GOAL_SOURCES_REQUIRED: "financial.goals.errors.sourcesRequired",
  UNKNOWN: "common.errors.generic",
};

function getFinancialErrorMessageKey(
  error: unknown,
): TranslationKeys | undefined {
  if (!error) {
    return undefined;
  }

  // Fix 18: a refusal the app has no copy for stays in the form with a neutral text.
  if (error instanceof ActionRefused) {
    return "common.errors.actionRefused";
  }

  if (error instanceof FamilyArchived) {
    return "family.errors.archived";
  }

  if (error instanceof FinancingRefused) {
    return FINANCING_REFUSED_KEYS[error.reason];
  }

  if (error instanceof GoalRefused) {
    return GOAL_REFUSED_KEYS[error.reason];
  }

  // Spec 188 FR 14: a series-wide write on a series a routine task drives; the edit dialog shows where to change it.
  if (error instanceof SeriesManagedByRoutine) {
    return "financial.transactions.scopeManagedHint";
  }

  if (error instanceof InboxItemNotOpen) {
    return "financial.inbox.notOpen";
  }

  if (error instanceof ApiTokenLimit) {
    return "configurations.integrations.errors.tokenLimit";
  }

  if (error instanceof ApiTokenOwnerArchived) {
    return "configurations.integrations.errors.ownerArchived";
  }

  if (error instanceof ReinvestmentInvalidCategory) {
    return "investment.settings.reinvestment.errors.invalidCategory";
  }

  if (error instanceof ReinvestmentInvalidAccount) {
    return "investment.settings.reinvestment.errors.invalidAccount";
  }

  if (error instanceof AccountArchived) {
    return "financial.errors.accountArchived";
  }

  if (error instanceof CreditCardArchived) {
    return "financial.errors.cardArchived";
  }

  if (error instanceof CategoryArchived) {
    return "financial.errors.categoryArchived";
  }

  if (error instanceof TagNameInUse) {
    return "financial.tagForm.nameInUse";
  }

  if (error instanceof CategoryParentArchived) {
    return "financial.errors.categoryParentArchived";
  }

  // Shown by its own dialog (the list of what blocks the archive), not as a form error.
  if (error instanceof CategoryHasPendingItems) {
    return undefined;
  }

  if (error instanceof InstallmentPaid) {
    return "financial.errors.installmentPaid";
  }

  if (error instanceof InvoiceIsPaid) {
    return "financial.errors.invoicePaid";
  }

  if (error instanceof TransferSameAccount) {
    return "financial.errors.transferSameAccount";
  }

  if (error instanceof TransferAccountArchived) {
    return "financial.errors.transferAccountArchived";
  }

  if (error instanceof TransferAmountMismatch) {
    return "financial.errors.transferAmountMismatch";
  }

  if (error instanceof TransferAmountInRequired) {
    return "financial.errors.transferAmountInRequired";
  }

  if (error instanceof TransferDateInBeforeOut) {
    return "financial.errors.transferDateInBeforeOut";
  }

  if (error instanceof RecurringOwnerLocked) {
    return "financial.errors.recurringOwnerLocked";
  }

  if (error instanceof StockPurchaseRowLocked) {
    return "financial.errors.stockPurchaseRowLocked";
  }

  if (error instanceof FinanceRowExternallyLocked) {
    return "financial.errors.financeRowExternallyLocked";
  }

  if (error instanceof TransferRowUseTransfer) {
    return "financial.errors.transferRowUseTransfer";
  }

  if (error instanceof SplitAdjustmentDuplicate) {
    return "financial.errors.splitAdjustmentDuplicate";
  }

  if (error instanceof SplitCardExpenseOnly) {
    return "financial.errors.splitCardExpenseOnly";
  }

  if (error instanceof SplitPartValueInvalid) {
    return "financial.errors.splitPartValueInvalid";
  }

  if (error instanceof SplitRowUseSplit) {
    return "financial.errors.splitRowUseSplit";
  }

  if (error instanceof SplitSourceNotAllowed) {
    return "financial.errors.splitSourceNotAllowed";
  }

  if (error instanceof SplitTooFewParts) {
    return "financial.errors.splitTooFewParts";
  }

  if (error instanceof SplitTooManyParts) {
    return "financial.errors.splitTooManyParts";
  }

  if (error instanceof SplitTotalMismatch) {
    return "financial.errors.splitTotalMismatch";
  }

  if (error instanceof SplitTotalZero) {
    return "financial.errors.splitTotalZero";
  }

  if (error instanceof InvoiceNotAvailable) {
    return "financial.errors.invoiceNotAvailable";
  }

  if (error instanceof RecurringFollowsDate) {
    return "financial.errors.recurringFollowsDate";
  }

  // Shown by its own list of what blocks the payment, not as a form error.
  if (error instanceof InvoiceHasProjected) {
    return undefined;
  }

  if (error instanceof TransactionNotProjected) {
    return "financial.errors.notProjected";
  }

  if (error instanceof InvoiceNotPayable) {
    return "financial.errors.invoiceNotPayable";
  }

  if (error instanceof PrepaymentBlocksEdit) {
    return "financial.errors.undoPrepaymentFirst";
  }

  if (error instanceof RecurrencePaidAfterEnd) {
    return "financial.errors.recurrencePaidAfterEnd";
  }

  if (error instanceof RecurrenceFrequencyBlocked) {
    return "financial.errors.recurrenceFrequencyBlocked";
  }

  if (error instanceof HasRefunds) {
    return "financial.errors.deleteRefundsFirst";
  }

  if (error instanceof RefundOverPurchase) {
    return "financial.errors.refundOverPurchase";
  }

  if (error instanceof OverAmountDue) {
    return "financial.errors.overAmountDue";
  }

  if (error instanceof AccountHasTransactions) {
    return "financial.accounts.errors.hasTransactions";
  }

  if (error instanceof CategoryHasTransactions) {
    return "financial.categories.errors.hasTransactions";
  }

  if (error instanceof CreditCardHasTransactions) {
    return "financial.cards.delete.hasTransactions";
  }

  if (error instanceof FinancialNotFound) {
    return "financial.errors.notFound";
  }

  if (error instanceof FinancialOwnerNotAllowed) {
    return "financial.errors.ownerNotAllowed";
  }

  return "common.errors.generic";
}

export { getFinancialErrorMessageKey };
