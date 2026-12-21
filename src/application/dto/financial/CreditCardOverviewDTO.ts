import CreditCardDTO from "@application/dto/financial/CreditCardDTO";
import CreditCardOverviewEntity from "@domain/entities/financial/CreditCardOverviewEntity";
import {
  CurrencyCode,
  DEFAULT_CURRENCY,
} from "@domain/entities/financial/Currency";
import InvoiceEntity, {
  InvoicePaymentEntity,
} from "@domain/entities/financial/InvoiceEntity";

export interface IInvoiceDTO {
  amount: number;
  amountDue: number;
  carryIn: number;
  closingDate: string;
  currency?: CurrencyCode;
  dueDate: string;
  earlyPaid: number;
  inboxAmount?: number;
  inboxCount?: number;
  listDate: string;
  net: number;
  payment?: InvoicePaymentEntity;
  paymentAfterDue: boolean;
  paymentDate: string;
  periodEnd: string;
  periodStart: string;
  projectedAmount?: number;
  projectedCount?: number;
  projectedTotal?: number;
  referenceMonth: string;
  status: string;
  total: number;
}

class CreditCardOverviewDTO {
  aggregate: {
    available: number;
    inboxAmount?: number;
    inboxCount?: number;
    projectedUsed?: number;
    totalLimit: number;
    used: number;
  };
  cards: CreditCardSummaryDTO[];

  constructor(params: {
    aggregate: {
      available: number;
      inboxAmount?: number;
      inboxCount?: number;
      projectedUsed?: number;
      totalLimit: number;
      used: number;
    };
    cards: CreditCardSummaryDTO[];
  }) {
    this.aggregate = params.aggregate;
    this.cards = params.cards;
  }

  static fromEntity(entity: CreditCardOverviewEntity) {
    return new CreditCardOverviewDTO({
      aggregate: { ...entity.aggregate },
      cards: entity.cards.map(
        (summary) =>
          new CreditCardSummaryDTO({
            available: summary.available,
            card: CreditCardDTO.fromEntity(summary.card),
            closedInvoices: summary.closedInvoices.map((invoice) =>
              InvoiceDTO.fromEntity(invoice),
            ),
            inboxAmount: summary.inboxAmount,
            inboxCount: summary.inboxCount,
            openInvoice: InvoiceDTO.fromEntity(summary.openInvoice),
            projectedUsed: summary.projectedUsed,
            upcomingInvoices: summary.upcomingInvoices.map((invoice) =>
              InvoiceDTO.fromEntity(invoice),
            ),
            used: summary.used,
          }),
      ),
    });
  }
}

export class CreditCardSummaryDTO {
  available: number;
  card: CreditCardDTO;
  closedInvoices: InvoiceDTO[];
  // Spec 166: open items inside `projectedUsed` (cents, count).
  inboxAmount: number;
  inboxCount: number;
  openInvoice: InvoiceDTO;
  projectedUsed: number;
  upcomingInvoices: InvoiceDTO[];
  used: number;

  constructor(params: {
    available: number;
    card: CreditCardDTO;
    closedInvoices: InvoiceDTO[];
    inboxAmount?: number;
    inboxCount?: number;
    openInvoice: InvoiceDTO;
    projectedUsed?: number;
    upcomingInvoices: InvoiceDTO[];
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

export class InvoiceDTO implements IInvoiceDTO {
  amount: number;
  amountDue: number;
  carryIn: number;
  closingDate: string;
  currency: CurrencyCode;
  dueDate: string;
  earlyPaid: number;
  // Spec 166: open "To record" items inside the projected fields (cents, count).
  inboxAmount: number;
  inboxCount: number;
  listDate: string;
  net: number;
  payment?: InvoicePaymentEntity;
  paymentAfterDue: boolean;
  paymentDate: string;
  periodEnd: string;
  periodStart: string;
  projectedAmount: number;
  projectedCount: number;
  projectedTotal: number;
  referenceMonth: string;
  status: string;
  total: number;

  constructor(params: IInvoiceDTO) {
    this.amount = params.amount;
    this.amountDue = params.amountDue;
    this.carryIn = params.carryIn;
    this.closingDate = params.closingDate;
    this.currency = params.currency ?? DEFAULT_CURRENCY;
    this.dueDate = params.dueDate;
    this.earlyPaid = params.earlyPaid;
    this.inboxAmount = params.inboxAmount ?? 0;
    this.inboxCount = params.inboxCount ?? 0;
    this.listDate = params.listDate;
    this.net = params.net;
    this.payment = params.payment;
    this.paymentAfterDue = params.paymentAfterDue;
    this.paymentDate = params.paymentDate;
    this.periodEnd = params.periodEnd;
    this.periodStart = params.periodStart;
    this.projectedAmount = params.projectedAmount ?? 0;
    this.projectedCount = params.projectedCount ?? 0;
    this.projectedTotal = params.projectedTotal ?? params.amountDue;
    this.referenceMonth = params.referenceMonth;
    this.status = params.status;
    this.total = params.total;
  }

  static fromEntity(entity: InvoiceEntity) {
    return new InvoiceDTO({
      amount: entity.amount,
      amountDue: entity.amountDue,
      carryIn: entity.carryIn,
      closingDate: entity.closingDate,
      currency: entity.currency,
      dueDate: entity.dueDate,
      earlyPaid: entity.earlyPaid,
      inboxAmount: entity.inboxAmount,
      inboxCount: entity.inboxCount,
      listDate: entity.listDate,
      net: entity.net,
      payment: entity.payment,
      paymentAfterDue: entity.paymentAfterDue,
      paymentDate: entity.paymentDate,
      periodEnd: entity.periodEnd,
      periodStart: entity.periodStart,
      projectedAmount: entity.projectedAmount,
      projectedCount: entity.projectedCount,
      projectedTotal: entity.projectedTotal,
      referenceMonth: entity.referenceMonth,
      status: entity.status,
      total: entity.total,
    });
  }
}

export default CreditCardOverviewDTO;
