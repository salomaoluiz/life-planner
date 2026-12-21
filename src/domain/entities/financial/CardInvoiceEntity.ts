import FinancialInboxItemEntity from "@domain/entities/financial/FinancialInboxItemEntity";
import InvoiceEntity from "@domain/entities/financial/InvoiceEntity";
import { OwnerType } from "@domain/entities/user/OwnerEntity";

export interface CardInvoiceCardEntity {
  color: string;
  id: string;
  lastDigits?: string;
  owner: OwnerType;
  ownerId: string;
  title: string;
}

// A refund, a prepayment discount or an early payment on the invoice (spec 032); money in cents.
export interface InvoiceCreditEntity {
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

export type InvoiceCreditKind =
  | "EARLY_PAYMENT"
  | "PREPAYMENT_DISCOUNT"
  | "REFUND";

// What a filtered invoice keeps: the signed sum (cents) and how many rows matched out of all its rows.
export interface InvoiceFilteredEntity {
  filteredTotal: number;
  matchedCount: number;
  purchaseCount: number;
}

export interface InvoicePurchaseEntity {
  category: string;
  categoryIcon?: string;
  categoryIconColor?: string;
  categoryId: string;
  date: string;
  description: string;
  // Spec 130: the part uses the description of its split.
  descriptionInherited?: boolean;
  id: string;
  installmentCount?: number;
  installmentNumber?: number;
  notes?: string;
  ownerId: string;
  // Moved into this invoice by a prepayment.
  prepaid?: boolean;
  // Spec 096: not charged yet.
  projected?: boolean;
  recurrenceId?: string;
  // Spec 130: set on the parts of a split.
  splitId?: string;
  splitPosition?: number;
  // Integer cents.
  value: number;
}

// Spec 130: the summary of a split inside an invoice; `matched*` count the parts returned under the request filters.
export interface InvoiceSplitEntity {
  date: string;
  description: string;
  matchedCount: number;
  // Integer cents.
  matchedTotal: number;
  partCount: number;
  stockPurchaseId?: string;
  // Whole split, integer cents, positive.
  total: number;
}

// One card invoice with its purchases: a line of the transactions list and the invoice detail.
class CardInvoiceEntity {
  card: CardInvoiceCardEntity;
  credits: InvoiceCreditEntity[];
  // Spec 045: set when the list was filtered; `purchases`/`credits` then hold only the matching rows.
  filtered?: InvoiceFilteredEntity;
  // Spec 166: the open "To record" items on this invoice.
  inbox: FinancialInboxItemEntity[];
  invoice: InvoiceEntity;
  // Spec 130: a split counts once.
  purchaseCount?: number;
  purchases: InvoicePurchaseEntity[];
  // Spec 130: only when the invoice has split parts.
  splits?: Record<string, InvoiceSplitEntity>;

  constructor(params: {
    card: CardInvoiceCardEntity;
    credits?: InvoiceCreditEntity[];
    filtered?: InvoiceFilteredEntity;
    inbox?: FinancialInboxItemEntity[];
    invoice: InvoiceEntity;
    purchaseCount?: number;
    purchases: InvoicePurchaseEntity[];
    splits?: Record<string, InvoiceSplitEntity>;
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
}

export default CardInvoiceEntity;
