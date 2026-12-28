import {
  CurrencyCode,
  DEFAULT_CURRENCY,
} from "@domain/entities/financial/Currency";
import { UpcomingInboxOriginEntity } from "@domain/entities/financial/FinancialInboxUpcomingEntity";
import { GoalItemPanelEntity } from "@domain/entities/financial/GoalEntity";
import { OwnerType } from "@domain/entities/user/OwnerEntity";

// Spec 165: "To record" (Para lançar) inbox. Same enum values as the API.
// Spec 168: a GOAL item is a TRANSFER (account source) or a CONTRIBUTION (asset source).
type FinanceInboxKind = "CONTRIBUTION" | "EXPENSE" | "INCOME" | "TRANSFER";
type FinanceInboxSource = "API" | "FINANCING" | "GOAL" | "REINVESTMENT";
type FinanceInboxStatus = "DISCARDED" | "OPEN" | "RECORDED";

interface FinancialInboxListEntity {
  count: number;
  items: FinancialInboxItemEntity[];
  // Spec 172: every origin with an upcoming item (or an open item), to draw the "+N upcoming" line.
  upcomingOrigins: UpcomingInboxOriginEntity[];
}

interface IFinancialInboxItemEntity {
  accountId: null | string;
  // Integer cents.
  amount: number;
  // Spec 168: the asset of a CONTRIBUTION goal item.
  assetId?: string;
  categoryId: null | string;
  createdAt: string;
  creditCardId: null | string;
  currency?: CurrencyCode;
  // ISO instant of the calendar day the API sent (`YYYY-MM-DD`).
  date: string;
  description: string;
  // Spec 167: the financing of a FINANCING item.
  financingId?: string;
  // Spec 168: the goal of a GOAL item and the data of its record panel.
  goal?: GoalItemPanelEntity;
  goalId?: string;
  // Spec 172: an upcoming item has no id; `id` carries its key.
  id: string;
  key?: string;
  kind: FinanceInboxKind;
  missingFxCount: number;
  // `YYYY-MM` of a reinvestment item; null for API items.
  month: null | string;
  // Spec 172: the financing, goal or owner (reinvestment) an upcoming item belongs to.
  originId?: string;
  owner: OwnerType;
  ownerId: string;
  source: FinanceInboxSource;
  sourceText: null | string;
  // Spec 168: the destination account of a TRANSFER goal item.
  toAccountId?: string;
  tokenName: null | string;
  // Spec 172: true for a computed item of a future month (not recordable yet).
  upcoming?: boolean;
}

class FinancialInboxItemEntity implements IFinancialInboxItemEntity {
  accountId: null | string;
  amount: number;
  assetId?: string;
  categoryId: null | string;
  createdAt: string;
  creditCardId: null | string;
  currency: CurrencyCode;
  date: string;
  description: string;
  financingId?: string;
  goal?: GoalItemPanelEntity;
  goalId?: string;
  id: string;
  key?: string;
  kind: FinanceInboxKind;
  missingFxCount: number;
  month: null | string;
  originId?: string;
  owner: OwnerType;
  ownerId: string;
  source: FinanceInboxSource;
  sourceText: null | string;
  toAccountId?: string;
  tokenName: null | string;
  upcoming?: boolean;

  constructor(params: IFinancialInboxItemEntity) {
    this.accountId = params.accountId;
    this.amount = params.amount;
    this.assetId = params.assetId;
    this.categoryId = params.categoryId;
    this.createdAt = params.createdAt;
    this.creditCardId = params.creditCardId;
    this.currency = params.currency ?? DEFAULT_CURRENCY;
    this.date = params.date;
    this.description = params.description;
    this.financingId = params.financingId;
    this.goal = params.goal;
    this.goalId = params.goalId;
    this.id = params.id;
    this.key = params.key;
    this.kind = params.kind;
    this.missingFxCount = params.missingFxCount;
    this.month = params.month;
    this.originId = params.originId;
    this.owner = params.owner;
    this.ownerId = params.ownerId;
    this.source = params.source;
    this.sourceText = params.sourceText;
    this.toAccountId = params.toAccountId;
    this.tokenName = params.tokenName;
    this.upcoming = params.upcoming;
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
