import { CurrencyCode } from "@domain/entities/financial/Currency";
import FinancialInboxItemEntity, {
  FinanceInboxKind,
  FinanceInboxSource,
} from "@domain/entities/financial/FinancialInboxItemEntity";
import { GoalItemPanelEntity } from "@domain/entities/financial/GoalEntity";

export interface IInboxItemDTO {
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
  owner: string;
  ownerId: string;
  source: FinanceInboxSource;
  sourceText: null | string;
  toAccountId?: string;
  tokenName: null | string;
  upcoming?: boolean;
}

class InboxItemDTO implements IInboxItemDTO {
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
  owner: string;
  ownerId: string;
  source: FinanceInboxSource;
  sourceText: null | string;
  toAccountId?: string;
  tokenName: null | string;
  upcoming?: boolean;

  // Spec 172: a computed item of a future month; it is shown, never recorded or discarded.
  get isUpcoming() {
    return this.upcoming === true;
  }

  constructor(params: IInboxItemDTO) {
    this.accountId = params.accountId;
    this.amount = params.amount;
    this.assetId = params.assetId;
    this.categoryId = params.categoryId;
    this.createdAt = params.createdAt;
    this.creditCardId = params.creditCardId;
    this.currency = params.currency;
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

  static fromEntity(entity: FinancialInboxItemEntity) {
    return new InboxItemDTO({
      accountId: entity.accountId,
      amount: entity.amount,
      assetId: entity.assetId,
      categoryId: entity.categoryId,
      createdAt: entity.createdAt,
      creditCardId: entity.creditCardId,
      currency: entity.currency,
      date: entity.date,
      description: entity.description,
      financingId: entity.financingId,
      goal: entity.goal,
      goalId: entity.goalId,
      id: entity.id,
      key: entity.key,
      kind: entity.kind,
      missingFxCount: entity.missingFxCount,
      month: entity.month,
      originId: entity.originId,
      owner: entity.owner,
      ownerId: entity.ownerId,
      source: entity.source,
      sourceText: entity.sourceText,
      toAccountId: entity.toAccountId,
      tokenName: entity.tokenName,
      upcoming: entity.upcoming,
    });
  }
}

export default InboxItemDTO;
