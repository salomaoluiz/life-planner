import {
  CurrencyCode,
  DEFAULT_CURRENCY,
} from "@domain/entities/financial/Currency";
import { OwnerType } from "@domain/entities/user/OwnerEntity";

// Spec 165: "To record" (Para lançar) inbox. Same enum values as the API.
type FinanceInboxKind = "EXPENSE" | "INCOME";
type FinanceInboxSource = "API" | "FINANCING" | "REINVESTMENT";
type FinanceInboxStatus = "DISCARDED" | "OPEN" | "RECORDED";

interface FinancialInboxListEntity {
  count: number;
  items: FinancialInboxItemEntity[];
}

interface IFinancialInboxItemEntity {
  accountId: null | string;
  // Integer cents.
  amount: number;
  categoryId: null | string;
  createdAt: string;
  creditCardId: null | string;
  currency?: CurrencyCode;
  // ISO instant of the calendar day the API sent (`YYYY-MM-DD`).
  date: string;
  description: string;
  // Spec 167: the financing of a FINANCING item.
  financingId?: string;
  id: string;
  kind: FinanceInboxKind;
  missingFxCount: number;
  // `YYYY-MM` of a reinvestment item; null for API items.
  month: null | string;
  owner: OwnerType;
  ownerId: string;
  source: FinanceInboxSource;
  sourceText: null | string;
  tokenName: null | string;
}

class FinancialInboxItemEntity implements IFinancialInboxItemEntity {
  accountId: null | string;
  amount: number;
  categoryId: null | string;
  createdAt: string;
  creditCardId: null | string;
  currency: CurrencyCode;
  date: string;
  description: string;
  financingId?: string;
  id: string;
  kind: FinanceInboxKind;
  missingFxCount: number;
  month: null | string;
  owner: OwnerType;
  ownerId: string;
  source: FinanceInboxSource;
  sourceText: null | string;
  tokenName: null | string;

  constructor(params: IFinancialInboxItemEntity) {
    this.accountId = params.accountId;
    this.amount = params.amount;
    this.categoryId = params.categoryId;
    this.createdAt = params.createdAt;
    this.creditCardId = params.creditCardId;
    this.currency = params.currency ?? DEFAULT_CURRENCY;
    this.date = params.date;
    this.description = params.description;
    this.financingId = params.financingId;
    this.id = params.id;
    this.kind = params.kind;
    this.missingFxCount = params.missingFxCount;
    this.month = params.month;
    this.owner = params.owner;
    this.ownerId = params.ownerId;
    this.source = params.source;
    this.sourceText = params.sourceText;
    this.tokenName = params.tokenName;
  }
}

export type {
  FinanceInboxKind,
  FinanceInboxSource,
  FinanceInboxStatus,
  FinancialInboxListEntity,
  IFinancialInboxItemEntity,
};
export default FinancialInboxItemEntity;
