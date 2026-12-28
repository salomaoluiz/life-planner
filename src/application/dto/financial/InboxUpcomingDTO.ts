import {
  FinancialInboxUpcomingEntity,
  UpcomingInboxItemEntity,
  UpcomingInboxOriginEntity,
  UpcomingInboxTotalsEntity,
} from "@domain/entities/financial/FinancialInboxUpcomingEntity";

// Spec 172: the computed items of the next months, their origins and the totals (cents).
class InboxUpcomingDTO {
  from: string;
  fxMissingCount: number;
  items: UpcomingInboxItemEntity[];
  origins: UpcomingInboxOriginEntity[];
  to: string;
  totals: UpcomingInboxTotalsEntity;

  constructor(params: {
    from: string;
    fxMissingCount: number;
    items: UpcomingInboxItemEntity[];
    origins: UpcomingInboxOriginEntity[];
    to: string;
    totals: UpcomingInboxTotalsEntity;
  }) {
    this.fxMissingCount = params.fxMissingCount;
    this.from = params.from;
    this.items = params.items;
    this.origins = params.origins;
    this.to = params.to;
    this.totals = params.totals;
  }

  static fromEntity(entity: FinancialInboxUpcomingEntity): InboxUpcomingDTO {
    return new InboxUpcomingDTO(entity);
  }
}

export default InboxUpcomingDTO;
