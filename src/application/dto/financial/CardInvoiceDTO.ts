import { InvoiceDTO } from "@application/dto/financial/CreditCardOverviewDTO";
import InboxItemDTO from "@application/dto/financial/InboxItemDTO";
import CardInvoiceEntity, {
  CardInvoiceCardEntity,
  InvoiceCreditEntity,
  InvoiceFilteredEntity,
  InvoicePurchaseEntity,
  InvoiceSplitEntity,
} from "@domain/entities/financial/CardInvoiceEntity";

class CardInvoiceDTO {
  card: CardInvoiceCardEntity;
  credits: InvoiceCreditEntity[];
  filtered?: InvoiceFilteredEntity;
  // Spec 166: the open "To record" items on this invoice.
  inbox: InboxItemDTO[];
  invoice: InvoiceDTO;
  purchaseCount?: number;
  purchases: InvoicePurchaseEntity[];
  splits?: Record<string, InvoiceSplitEntity>;

  constructor(params: {
    card: CardInvoiceCardEntity;
    credits?: InvoiceCreditEntity[];
    filtered?: InvoiceFilteredEntity;
    inbox?: InboxItemDTO[];
    invoice: InvoiceDTO;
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

  static fromEntity(entity: CardInvoiceEntity) {
    return new CardInvoiceDTO({
      card: { ...entity.card },
      credits: entity.credits.map((credit) => ({ ...credit })),
      filtered: entity.filtered && { ...entity.filtered },
      inbox: entity.inbox.map((item) => InboxItemDTO.fromEntity(item)),
      invoice: InvoiceDTO.fromEntity(entity.invoice),
      purchaseCount: entity.purchaseCount,
      purchases: entity.purchases.map((purchase) => ({ ...purchase })),
      splits: entity.splits && { ...entity.splits },
    });
  }
}

export default CardInvoiceDTO;
