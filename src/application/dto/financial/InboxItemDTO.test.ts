import FinancialInboxItemEntity from "@domain/entities/financial/FinancialInboxItemEntity";
import { OwnerType } from "@domain/entities/user/OwnerEntity";

import InboxItemDTO from "./InboxItemDTO";

const entity = new FinancialInboxItemEntity({
  accountId: "acc-1",
  amount: 1234,
  categoryId: null,
  createdAt: "2026-12-16T15:02:11Z",
  creditCardId: null,
  date: "2026-12-16T03:00:00.000Z",
  description: "Padaria",
  id: "item-1",
  kind: "EXPENSE",
  missingFxCount: 0,
  month: null,
  owner: OwnerType.USER,
  ownerId: "owner-1",
  source: "API",
  sourceText: "Cartão Azul",
  tokenName: "iPhone Carteira",
});

it("SHOULD copy every field of the entity", () => {
  expect(InboxItemDTO.fromEntity(entity)).toEqual({
    ...entity,
    owner: "USER",
  });
});
