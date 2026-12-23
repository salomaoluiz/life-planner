import { FinancialInboxListEntity } from "@domain/entities/financial/FinancialInboxItemEntity";
import { UpcomingInboxOriginEntity } from "@domain/entities/financial/FinancialInboxUpcomingEntity";

import InboxItemDTO from "./InboxItemDTO";

export interface IInboxListDTO {
  count: number;
  items: InboxItemDTO[];
  upcomingOrigins?: UpcomingInboxOriginEntity[];
}

class InboxListDTO implements IInboxListDTO {
  count: number;
  items: InboxItemDTO[];
  // Spec 172: the origins with upcoming months (the "+N upcoming" line and the next item).
  upcomingOrigins: UpcomingInboxOriginEntity[];

  constructor(params: IInboxListDTO) {
    this.count = params.count;
    this.items = params.items;
    this.upcomingOrigins = params.upcomingOrigins ?? [];
  }

  static fromEntity(entity: FinancialInboxListEntity) {
    return new InboxListDTO({
      count: entity.count,
      items: entity.items.map((item) => InboxItemDTO.fromEntity(item)),
      upcomingOrigins: entity.upcomingOrigins,
    });
  }
}

export default InboxListDTO;
