import FinancialInboxItemEntity from "@domain/entities/financial/FinancialInboxItemEntity";
import { OwnerType } from "@domain/entities/user/OwnerEntity";

import InboxListDTO from "./InboxListDTO";

const item = new FinancialInboxItemEntity({
  accountId: null,
  amount: 5000,
  categoryId: "cat-1",
  createdAt: "2026-12-16T15:02:11Z",
  creditCardId: null,
  date: "2026-12-31T03:00:00.000Z",
  description: "Reinvestment Dec 2026",
  id: "item-1",
  kind: "EXPENSE",
  missingFxCount: 1,
  month: "2026-12",
  owner: OwnerType.USER,
  ownerId: "owner-1",
  source: "REINVESTMENT",
  sourceText: null,
  tokenName: null,
});

it("SHOULD map the items AND the count", () => {
  const list = InboxListDTO.fromEntity({
    count: 2,
    items: [item],
    upcomingOrigins: [],
  });

  expect(list.count).toBe(2);
  expect(list.items).toHaveLength(1);
  expect(list.items[0]).toEqual({
    ...item,
    owner: "USER",
  });
});
