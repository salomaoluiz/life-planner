import { CurrencyCode } from "@domain/entities/financial/Currency";
import FinancialInboxItemEntity, {
  FinanceInboxKind,
  FinanceInboxSource,
} from "@domain/entities/financial/FinancialInboxItemEntity";

export interface IInboxItemDTO {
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
  owner: string;
  ownerId: string;
  source: FinanceInboxSource;
  sourceText: null | string;
  tokenName: null | string;
}

class InboxItemDTO implements IInboxItemDTO {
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
  owner: string;
  ownerId: string;
  source: FinanceInboxSource;
  sourceText: null | string;
  tokenName: null | string;

  constructor(params: IInboxItemDTO) {
    this.accountId = params.accountId;
    this.amount = params.amount;
    this.categoryId = params.categoryId;
    this.createdAt = params.createdAt;
    this.creditCardId = params.creditCardId;
    this.currency = params.currency;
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

  static fromEntity(entity: FinancialInboxItemEntity) {
    return new InboxItemDTO({
      accountId: entity.accountId,
      amount: entity.amount,
      categoryId: entity.categoryId,
      createdAt: entity.createdAt,
      creditCardId: entity.creditCardId,
      currency: entity.currency,
      date: entity.date,
      description: entity.description,
      financingId: entity.financingId,
      id: entity.id,
      kind: entity.kind,
      missingFxCount: entity.missingFxCount,
      month: entity.month,
      owner: entity.owner,
      ownerId: entity.ownerId,
      source: entity.source,
      sourceText: entity.sourceText,
      tokenName: entity.tokenName,
    });
  }
}

export default InboxItemDTO;
