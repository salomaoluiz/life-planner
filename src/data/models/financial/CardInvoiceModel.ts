import { InvoiceModel } from "@data/models/financial/CreditCardOverviewModel";
import FinancialInboxModel from "@data/models/financial/FinancialInboxModel";
import { OwnerType } from "@data/models/financial/TransactionModel";
import { InvoiceCreditKind } from "@domain/entities/financial/CardInvoiceEntity";
import FinancialInboxItemEntity from "@domain/entities/financial/FinancialInboxItemEntity";

export interface InvoiceCreditModel {
  accountId?: string;
  accountName?: string;
  date: string;
  description: string;
  id: string;
  kind: InvoiceCreditKind;
  method?: "ACCOUNT" | "EXTERNAL";
  refundedName?: string;
  refundedPlanId?: string;
  refundedTransactionId?: string;
  value: number;
}

export interface InvoiceFilteredModel {
  filteredTotal: number;
  matchedCount: number;
  purchaseCount: number;
}

export interface InvoicePurchaseModel {
  category: string;
  categoryIcon?: string;
  categoryIconColor?: string;
  categoryId: string;
  date: string;
  description: string;
  descriptionInherited?: boolean;
  id: string;
  installmentCount?: number;
  installmentNumber?: number;
  notes?: string;
  ownerId: string;
  prepaid: boolean;
  // Spec 096: a purchase not charged yet.
  projected: boolean;
  // Spec 096: the series of a recurring purchase.
  recurrenceId?: string;
  splitId?: string;
  splitPosition?: number;
  value: number;
}

export interface InvoiceSplitModel {
  date: string;
  description: string;
  matchedCount: number;
  matchedTotal: number;
  partCount: number;
  stockPurchaseId?: string;
  total: number;
}

// One invoice with its purchases: the API shape of `GET /credit-cards/invoices` and `…/:id/invoices/:month`.
class CardInvoiceModel {
  card: {
    color: string;
    id: string;
    lastDigits?: string;
    owner: OwnerType;
    ownerId: string;
    title: string;
  };
  credits: InvoiceCreditModel[];
  filtered?: InvoiceFilteredModel;
  // Spec 166: the open "To record" items on this invoice.
  inbox: FinancialInboxItemEntity[];
  invoice: InvoiceModel;
  purchaseCount?: number;
  purchases: InvoicePurchaseModel[];
  splits?: Record<string, InvoiceSplitModel>;

  constructor(params: {
    card: CardInvoiceModel["card"];
    credits?: InvoiceCreditModel[];
    filtered?: InvoiceFilteredModel;
    inbox?: FinancialInboxItemEntity[];
    invoice: InvoiceModel;
    purchaseCount?: number;
    purchases: InvoicePurchaseModel[];
    splits?: Record<string, InvoiceSplitModel>;
  }) {
    this.card = params.card;
    this.credits = params.credits ?? [];
    this.filtered = params.filtered;
    this.inbox = params.inbox ?? [];
    this.invoice = params.invoice;
    this.purchaseCount = params.purchaseCount;
    this.purchases = params.purchases;
    this.splits = params.splits;
  }

  static fromJSON(data: Record<string, unknown>): CardInvoiceModel {
    const card = data.card as Record<string, unknown>;
    const purchases = (data.purchases ?? []) as Record<string, unknown>[];
    const credits = (data.credits ?? []) as Record<string, unknown>[];

    return new CardInvoiceModel({
      card: {
        color: card.color as string,
        id: card.id as string,
        lastDigits: (card.lastDigits as string | undefined) ?? undefined,
        owner: card.owner as OwnerType,
        ownerId: card.ownerId as string,
        title: card.title as string,
      },
      credits: credits.map((credit) => ({
        accountId: (credit.accountId as null | string) ?? undefined,
        accountName: (credit.accountName as null | string) ?? undefined,
        date: credit.date as string,
        description: credit.description as string,
        id: credit.id as string,
        kind: credit.kind as InvoiceCreditKind,
        method: (credit.method as "ACCOUNT" | "EXTERNAL" | null) ?? undefined,
        refundedName: (credit.refundedName as null | string) ?? undefined,
        refundedPlanId: (credit.refundedPlanId as null | string) ?? undefined,
        refundedTransactionId:
          (credit.refundedTransactionId as null | string) ?? undefined,
        value: Number(credit.value),
      })),
      filtered:
        data.matchedCount === undefined
          ? undefined
          : {
              filteredTotal: Number(data.filteredTotal),
              matchedCount: Number(data.matchedCount),
              purchaseCount: Number(data.purchaseCount),
            },
      inbox: ((data.inbox as Record<string, unknown>[] | undefined) ?? []).map(
        (item) => FinancialInboxModel.fromJSON(item),
      ),
      invoice: InvoiceModel.fromJSON(data.invoice as Record<string, unknown>),
      purchaseCount:
        data.purchaseCount === undefined || data.purchaseCount === null
          ? undefined
          : Number(data.purchaseCount),
      purchases: purchases.map((purchase) => ({
        category: purchase.category as string,
        categoryIcon: purchase.categoryIcon as string | undefined,
        categoryIconColor: purchase.categoryIconColor as string | undefined,
        categoryId: purchase.categoryId as string,
        date: purchase.date as string,
        description: purchase.description as string,
        descriptionInherited: purchase.descriptionInherited ? true : undefined,
        id: purchase.id as string,
        installmentCount:
          (purchase.installmentCount as null | number) ?? undefined,
        installmentNumber:
          (purchase.installmentNumber as null | number) ?? undefined,
        notes: (purchase.notes as null | string) ?? undefined,
        ownerId: purchase.ownerId as string,
        prepaid: Boolean(purchase.prepaid),
        projected: Boolean(purchase.projected),
        recurrenceId: (purchase.recurrenceId as null | string) ?? undefined,
        splitId: (purchase.splitId as null | string) ?? undefined,
        splitPosition:
          purchase.splitPosition === undefined ||
          purchase.splitPosition === null
            ? undefined
            : Number(purchase.splitPosition),
        value: Number(purchase.value),
      })),
      splits: toSplits(
        data.splits as Record<string, Record<string, unknown>> | undefined,
      ),
    });
  }
}

function toSplits(raw?: Record<string, Record<string, unknown>>) {
  if (!raw) {
    return undefined;
  }

  return Object.fromEntries(
    Object.entries(raw).map(([id, split]) => [
      id,
      {
        date: split.date as string,
        description: split.description as string,
        matchedCount: Number(split.matchedCount),
        matchedTotal: Number(split.matchedTotal),
        partCount: Number(split.partCount),
        stockPurchaseId: (split.stockPurchaseId as null | string) ?? undefined,
        total: Number(split.total),
      },
    ]),
  );
}

export default CardInvoiceModel;
