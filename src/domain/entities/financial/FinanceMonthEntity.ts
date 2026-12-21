import { CurrencyCode } from "@domain/entities/financial/Currency";

import CardInvoiceEntity from "./CardInvoiceEntity";
import DailyBalanceEntity from "./DailyBalanceEntity";
import FinancialInboxItemEntity from "./FinancialInboxItemEntity";
import ProjectedOccurrenceEntity from "./ProjectedOccurrenceEntity";
import TransactionEntity from "./TransactionEntity";

// Spec 080: money in cents. The first four are the real figures of the month; the projected pair is what the series
// still add to a month after the current one.
export interface FinanceMonthSummaryEntity {
  // Spec 103: the currency of every figure (the one the month was asked in).
  currency?: CurrencyCode;
  expense: number;
  // Spec 166: cents of the open "To record" items of the month (inside toPay/toReceive); absent without items.
  inboxCount?: number;
  inboxExpense?: number;
  inboxIncome?: number;
  income: number;
  projectedExpense: number;
  projectedIncome: number;
  toPay: number;
  toReceive: number;
}

// Everything the transactions screen shows for one month: the account rows (card purchases live on their invoice).
interface FinanceMonthEntity {
  dailyBalances: DailyBalanceEntity;
  // Spec 166 FR 15: the open items of the month that follow the filters.
  inbox: FinancialInboxItemEntity[];
  invoices: CardInvoiceEntity[];
  projections: ProjectedOccurrenceEntity[];
  summary: FinanceMonthSummaryEntity;
  transactions: TransactionEntity[];
}

export default FinanceMonthEntity;
