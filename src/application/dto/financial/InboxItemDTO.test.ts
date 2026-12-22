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

it("SHOULD copy the goal fields of a GOAL item (spec 168)", () => {
  const goalItem = new FinancialInboxItemEntity({
    accountId: "acc-1",
    amount: 88500,
    assetId: "asset-1",
    categoryId: null,
    createdAt: "2026-12-01T03:00:00Z",
    creditCardId: null,
    date: "2026-12-05T03:00:00.000Z",
    description: "Save for Emergency",
    goal: {
      cameIn: 50000,
      color: null,
      icon: "shield",
      id: "goal-1",
      month: "2026-12",
      name: "Emergency",
      needed: 138500,
      sources: [{ id: "asset-1", kind: "ASSET", name: "Bond" }],
    },
    goalId: "goal-1",
    id: "item-2",
    kind: "CONTRIBUTION",
    missingFxCount: 0,
    month: "2026-12",
    owner: OwnerType.USER,
    ownerId: "owner-1",
    source: "GOAL",
    sourceText: null,
    toAccountId: "acc-2",
    tokenName: null,
  });

  expect(InboxItemDTO.fromEntity(goalItem)).toMatchObject({
    assetId: "asset-1",
    goal: { id: "goal-1" },
    goalId: "goal-1",
    kind: "CONTRIBUTION",
    source: "GOAL",
    toAccountId: "acc-2",
  });
});
