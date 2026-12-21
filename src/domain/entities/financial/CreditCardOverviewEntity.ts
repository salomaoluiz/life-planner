import CreditCardEntity from "@domain/entities/financial/CreditCardEntity";
import InvoiceEntity from "@domain/entities/financial/InvoiceEntity";

class CreditCardOverviewEntity {
  aggregate: {
    available: number;
    inboxAmount?: number;
    inboxCount?: number;
    projectedUsed?: number;
    totalLimit: number;
    used: number;
  };
  cards: CreditCardSummaryEntity[];

  constructor(params: {
    aggregate: {
      available: number;
      inboxAmount?: number;
      inboxCount?: number;
      projectedUsed?: number;
      totalLimit: number;
      used: number;
    };
    cards: CreditCardSummaryEntity[];
  }) {
    this.aggregate = params.aggregate;
    this.cards = params.cards;
  }
}

export class CreditCardSummaryEntity {
  available: number;
  card: CreditCardEntity;
  closedInvoices: InvoiceEntity[];
  // Spec 166: open items inside `projectedUsed` (cents, count).
  inboxAmount: number;
  inboxCount: number;
  openInvoice: InvoiceEntity;
  projectedUsed: number;
  upcomingInvoices: InvoiceEntity[];
  used: number;

  constructor(params: {
    available: number;
    card: CreditCardEntity;
    closedInvoices: InvoiceEntity[];
    inboxAmount?: number;
    inboxCount?: number;
    openInvoice: InvoiceEntity;
    projectedUsed?: number;
    upcomingInvoices: InvoiceEntity[];
    used: number;
  }) {
    this.available = params.available;
    this.card = params.card;
    this.closedInvoices = params.closedInvoices;
    this.inboxAmount = params.inboxAmount ?? 0;
    this.inboxCount = params.inboxCount ?? 0;
    this.openInvoice = params.openInvoice;
    this.projectedUsed = params.projectedUsed ?? 0;
    this.upcomingInvoices = params.upcomingInvoices;
    this.used = params.used;
  }
}

export default CreditCardOverviewEntity;
