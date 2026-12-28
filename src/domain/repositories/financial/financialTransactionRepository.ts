import { CurrencyCode } from "@domain/entities/financial/Currency";
import FinanceMonthEntity from "@domain/entities/financial/FinanceMonthEntity";
import { InstallmentScope } from "@domain/entities/financial/InstallmentPlanEntity";
import {
  ExportFileEntity,
  ExportQuery,
  ExportRequest,
  ImportRequest,
  ImportValidationEntity,
} from "@domain/entities/financial/TransactionCsv";
import TransactionEntity, {
  TransactionType,
} from "@domain/entities/financial/TransactionEntity";
import {
  TransactionDateRange,
  TransactionQueryFilter,
  TransactionReadOptions,
} from "@domain/entities/financial/TransactionQueryFilter";
import { OwnerType } from "@domain/entities/user/OwnerEntity";

export type FinancialTransactionRepository = {
  // Spec 096 FR 4: turns a projected card purchase into the real charge (value and date as charged).
  confirmTransaction(params: ConfirmTransactionRepositoryParams): Promise<void>;
  createTransaction(
    params: CreateTransactionRepositoryParams,
  ): Promise<TransactionEntity>;
  deleteTransaction(params: DeleteTransactionRepositoryParams): Promise<void>;
  // Spec 047: the CSV of a period and scope.
  exportTransactions(params: ExportRequest): Promise<ExportFileEntity>;
  // Spec 047: how many rows an export of the query would write.
  getExportCount(params: ExportQuery): Promise<number>;
  // Spec 045: account rows that match the filters (no cache).
  getFilteredTransactions(
    params: GetFilteredTransactionsRepositoryParams,
  ): Promise<TransactionEntity[]>;
  // Spec 080: rows, invoices, balances, projections and summary of one month in one request (no cache).
  getFinanceMonth(params: {
    currency?: CurrencyCode;
    locale?: string;
    month: string;
    ownerIds: string[];
  }): Promise<FinanceMonthEntity>;
  // Spec 077: one row; `undefined` when it is missing or not readable.
  getTransactionById(id: string): Promise<TransactionEntity | undefined>;
  // Only the given period (spec 078: the API needs one), never persisted.
  getTransactions(
    ownerIds: string[],
    range: TransactionDateRange,
    options?: TransactionReadOptions,
  ): Promise<TransactionEntity[]>;
  // Spec 077: any transaction of the category in the last two years (account rows or card purchases).
  hasCategoryTransactions(
    ownerIds: string[],
    categoryId: string,
  ): Promise<boolean>;
  // Spec 047: writes every row or none; a 422 throws `ImportRowsInvalid`.
  importTransactions(params: ImportRequest): Promise<number>;
  updateTransaction(params: UpdateTransactionRepositoryParams): Promise<void>;
  // Spec 047: dry run, nothing is written.
  validateImport(params: ImportRequest): Promise<ImportValidationEntity>;
};

interface ConfirmTransactionRepositoryParams {
  // ISO instant of the day charged.
  date: string;
  id: string;
  // Spec 095 rules; omitted = the invoice of the date.
  invoiceMonth?: string;
  ownerId: string;
  // Decimal text of the amount charged.
  value: string;
}

interface CreateTransactionRepositoryParams {
  accountId?: string;
  category: string;
  categoryId: string;
  creditCardId?: string;
  date: string;
  description: string;
  // Spec 165 FR 6: records this "To record" item in the same transaction (409 INBOX_ITEM_NOT_OPEN when not OPEN).
  inboxItemId?: string;
  // Spec 095: card purchases only; omitted = the invoice of the date.
  invoiceMonth?: string;
  // Spec 145: local-currency entry of a trip expense (needs `tripId`).
  local?: LocalAmountInput;
  notes?: null | string;
  owner: OwnerType;
  ownerId: string;
  // Account rows only; omitted → the API decides from the date (spec 033).
  paid?: boolean;
  // Spec 096: a card expense not charged yet.
  projected?: boolean;
  // Spec 043: tag names, resolved (or created) by the API in the owner.
  tags?: string[];
  // Spec 144: link the new row (or group) to a trip.
  // Spec 151: the booking of the trip this row pays.
  tripBookingId?: string;
  tripId?: string;
  type: TransactionType;
  value: string;
}
interface DeleteTransactionRepositoryParams {
  id: string;
  ownerId: string;
  // Required by the API on a recurring occurrence (spec 034 FR 29).
  scope?: InstallmentScope;
}
interface GetFilteredTransactionsRepositoryParams {
  filter: TransactionQueryFilter;
  ownerIds: string[];
}
// Spec 145: the amount typed in the trip currency (minor units) and the rate; `value` stays the BRL amount.
interface LocalAmountInput {
  fxRate: string;
  fxRateSource: "AWESOMEAPI" | "MANUAL" | "PTAX";
  originalAmount: number;
  originalCurrency: string;
}

interface UpdateTransactionRepositoryParams {
  accountId?: string;
  category?: string;
  categoryId?: string;
  creditCardId?: string;
  date?: string;
  description?: string;
  id: string;
  // Spec 095: the invoice of a card purchase (installment rows with `scope`); omitted = unchanged.
  invoiceMonth?: string;
  notes?: null | string;
  owner?: OwnerType;
  ownerId?: string;
  paid?: boolean;
  scope?: InstallmentScope;
  // `[]` removes every tag; omitted leaves them.
  tags?: string[];
  type?: TransactionType;
  value?: string;
}

export {
  ConfirmTransactionRepositoryParams,
  CreateTransactionRepositoryParams,
  GetFilteredTransactionsRepositoryParams,
  LocalAmountInput,
  UpdateTransactionRepositoryParams,
};
