import { FinancialInboxListEntity } from "@domain/entities/financial/FinancialInboxItemEntity";

import InboxItemDTO from "./InboxItemDTO";

export interface IInboxListDTO {
  count: number;
  items: InboxItemDTO[];
}

class InboxListDTO implements IInboxListDTO {
  count: number;
  items: InboxItemDTO[];

  constructor(params: IInboxListDTO) {
    this.count = params.count;
    this.items = params.items;
  }

  static fromEntity(entity: FinancialInboxListEntity) {
    return new InboxListDTO({
      count: entity.count,
      items: entity.items.map((item) => InboxItemDTO.fromEntity(item)),
    });
  }
}

export default InboxListDTO;
