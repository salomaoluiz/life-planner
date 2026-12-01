import {
  AccountArchived,
  BusinessError,
  CategoryArchived,
  CreditCardArchived,
  FinanceRowExternallyLocked,
  HasRefunds,
  InstallmentPaid,
  InvoiceIsPaid,
  InvoiceNotAvailable,
  OverAmountDue,
  PrepaymentBlocksEdit,
  RecurrenceFrequencyBlocked,
  RecurrencePaidAfterEnd,
  RecurringFollowsDate,
  RecurringOwnerLocked,
  RefundOverPurchase,
  SplitRowUseSplit,
  StockPurchaseRowLocked,
  TransferAccountArchived,
  TransferAmountInRequired,
  TransferAmountMismatch,
  TransferDateInBeforeOut,
  TransferRowUseTransfer,
  TransferSameAccount,
} from "@domain/entities/errors";

// The API answers 422 for several reasons on a transaction or card-credit write; the message tells them apart.
function unprocessableError(message: string): BusinessError | undefined {
  if (message.includes("An installment is in a paid invoice")) {
    return new InstallmentPaid();
  }

  if (message.includes("Occurrences after the new end date are paid")) {
    return new RecurrencePaidAfterEnd();
  }

  if (message.includes("An occurrence is paid")) {
    return new RecurrenceFrequencyBlocked();
  }

  // A recurring card occurrence in a paid invoice (spec 034 FR 30).
  if (message.includes("An occurrence is in a paid invoice")) {
    return new InvoiceIsPaid();
  }

  if (message.includes("Invoice is paid")) {
    return new InvoiceIsPaid();
  }

  // Spec 095: the chosen invoice is not one of the three options of the date.
  if (message.includes("Invoice is not available for this date")) {
    return new InvoiceNotAvailable();
  }

  if (message.includes("Recurring transactions follow the date")) {
    return new RecurringFollowsDate();
  }

  if (message.includes("Account is archived")) {
    return new AccountArchived();
  }

  if (message.includes("Category is archived")) {
    return new CategoryArchived();
  }

  // Fix 5: the reasons a write on an existing row is refused, instead of "account archived".
  if (message.includes("Owner cannot change on a recurring transaction")) {
    return new RecurringOwnerLocked();
  }

  if (message.includes("TRANSACTION_FROM_STOCK_PURCHASE")) {
    return new StockPurchaseRowLocked();
  }

  if (message.includes("SPLIT_ROW_USE_SPLIT")) {
    return new SplitRowUseSplit();
  }

  if (message.includes("EXTERNALLY_LOCKED")) {
    return new FinanceRowExternallyLocked();
  }

  if (message.includes("Credit card is archived")) {
    return new CreditCardArchived();
  }

  // Spec 098: the API answers the code of the rule in the message.
  if (message.includes("TRANSFER_SAME_ACCOUNT")) {
    return new TransferSameAccount();
  }

  if (message.includes("TRANSFER_ACCOUNT_ARCHIVED")) {
    return new TransferAccountArchived();
  }

  if (message.includes("TRANSFER_AMOUNT_MISMATCH")) {
    return new TransferAmountMismatch();
  }

  if (message.includes("TRANSFER_AMOUNT_IN_REQUIRED")) {
    return new TransferAmountInRequired();
  }

  if (message.includes("TRANSFER_DATE_IN_BEFORE_OUT")) {
    return new TransferDateInBeforeOut();
  }

  if (message.includes("TRANSFER_ROW_USE_TRANSFER")) {
    return new TransferRowUseTransfer();
  }

  if (message.includes("Undo the prepayment first")) {
    return new PrepaymentBlocksEdit();
  }

  if (message.includes("Delete its refunds first")) {
    return new HasRefunds();
  }

  if (message.includes("Refunds can't exceed")) {
    return new RefundOverPurchase();
  }

  if (message.includes("can't exceed what is left to pay")) {
    return new OverAmountDue();
  }

  return undefined;
}

export default unprocessableError;
