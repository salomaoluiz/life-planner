import FinanceMonthModel from "@data/models/financial/FinanceMonthModel";
import TransactionModel, {
  OwnerType,
  TransactionType,
} from "@data/models/financial/TransactionModel";
import { CurrencyCode } from "@domain/entities/financial/Currency";
import { InstallmentScope } from "@domain/entities/financial/InstallmentPlanEntity";
import {
  ExportFileEntity,
  ExportQuery,
  ExportRequest,
  ImportRequest,
  ImportValidationEntity,
} from "@domain/entities/financial/TransactionCsv";
import {
  TransactionDateRange,
  TransactionQueryFilter,
  TransactionReadOptions,
} from "@domain/entities/financial/TransactionQueryFilter";

export interface TransactionDatasource {
  confirmTransaction(params: ConfirmTransactionDatasourceParams): Promise<void>;
  createTransaction(
    params: CreateTransactionDatasourceParams,
  ): Promise<TransactionModel>;
  deleteTransaction(params: DeleteTransactionDatasourceParams): Promise<void>;
  exportTransactions(params: ExportRequest): Promise<ExportFileEntity>;
  getExportCount(params: ExportQuery): Promise<number>;
  getFilteredTransactions(
    params: GetFilteredTransactionsDatasourceParams,
  ): Promise<TransactionModel[]>;
  // Spec 080: rows, invoices, balances, projections and summary of one month in one request.
  getFinanceMonth(
    params: GetFinanceMonthDatasourceParams,
  ): Promise<FinanceMonthModel>;
  getTransactionById(id: string): Promise<TransactionModel | undefined>;
  getTransactions(
    ownerIds: string[],
    range: TransactionDateRange,
    options?: TransactionReadOptions,
  ): Promise<TransactionModel[]>;
  hasCategoryTransactions(
    ownerIds: string[],
    categoryId: string,
  ): Promise<boolean>;
  importTransactions(params: ImportRequest): Promise<number>;
  updateTransaction(params: UpdateTransactionDatasourceParams): Promise<void>;
  validateImport(params: ImportRequest): Promise<ImportValidationEntity>;
}

interface ConfirmTransactionDatasourceParams {
  date: string;
  id: string;
  invoiceMonth?: string;
  ownerId: string;
  value: string;
}

interface CreateTransactionDatasourceParams {
  accountId?: string;
  category: string;
  categoryId: string;
  creditCardId?: string;
  date: string;
  description: string;
  // Spec 165 FR 6: records this "To record" item in the same transaction.
  inboxItemId?: string;
  invoiceMonth?: string;
  // Spec 145: local-currency entry of a trip expense.
  local?: {
    fxRate: string;
    fxRateSource: "AWESOMEAPI" | "MANUAL" | "PTAX";
    originalAmount: number;
    originalCurrency: string;
  };
  notes?: null | string;
  owner: OwnerType;
  ownerId: string;
  // Account rows only; omitted → the API decides from the date (spec 033).
  paid?: boolean;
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

interface DeleteTransactionDatasourceParams {
  id: string;
  ownerId: string;
  scope?: InstallmentScope;
}

interface GetFilteredTransactionsDatasourceParams {
  filter: TransactionQueryFilter;
  ownerIds: string[];
}

interface GetFinanceMonthDatasourceParams {
  // Spec 103: only the data in this currency; the API default (BRL) when omitted.
  currency?: CurrencyCode;
  // Spec 172: the language of the descriptions of the upcoming rows.
  locale?: string;
  // `YYYY-MM`
  month: string;
  ownerIds: string[];
}

interface UpdateTransactionDatasourceParams {
  accountId?: string;
  category?: string;
  categoryId?: string;
  creditCardId?: string;
  date?: string;
  description?: string;
  id: string;
  invoiceMonth?: string;
  notes?: null | string;
  owner?: OwnerType;
  ownerId?: string;
  paid?: boolean;
  // Required by the API when the transaction is an installment (spec 030).
  scope?: InstallmentScope;
  // `[]` removes every tag; omitted leaves them.
  tags?: string[];
  type?: TransactionType;
  value?: string;
}

export {
  CreateTransactionDatasourceParams,
  GetFinanceMonthDatasourceParams,
  UpdateTransactionDatasourceParams,
};
