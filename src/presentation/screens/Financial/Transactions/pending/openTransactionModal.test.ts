import { router } from "expo-router";

import InboxItemDTO from "@application/dto/financial/InboxItemDTO";

import {
  INBOX_SOURCE_AUTOMATION,
  INBOX_SOURCE_REINVESTMENT,
  inboxRecordParams,
  openInboxRecordModal,
} from "./openTransactionModal";

jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));

function item(
  overrides: Partial<ConstructorParameters<typeof InboxItemDTO>[0]> = {},
) {
  return new InboxItemDTO({
    accountId: null,
    amount: 1234,
    categoryId: "cat-1",
    createdAt: "2026-12-16T15:02:11Z",
    creditCardId: "card-1",
    currency: "BRL",
    date: "2026-12-16T03:00:00.000Z",
    description: "Padaria",
    id: "item-1",
    kind: "EXPENSE",
    missingFxCount: 0,
    month: null,
    owner: "USER",
    ownerId: "owner-1",
    source: "API",
    sourceText: "Cartão Azul",
    tokenName: "iPhone Carteira",
    ...overrides,
  });
}

beforeEach(() => jest.clearAllMocks());

it("SHOULD build the prefill params of a card item with its token name", () => {
  expect(inboxRecordParams(item())).toEqual({
    amount: "1234",
    categoryId: "cat-1",
    creditCardId: "card-1",
    date: "2026-12-16T03:00:00.000Z",
    description: "Padaria",
    inboxItemId: "item-1",
    inboxSource: "iPhone Carteira",
    ownerId: "owner-1",
    type: "EXPENSE",
  });
});

it("SHOULD prefill an account income AND fall back to the source text or the automation marker", () => {
  expect(
    inboxRecordParams(
      item({
        accountId: "acc-1",
        creditCardId: null,
        kind: "INCOME",
        sourceText: null,
        tokenName: null,
      }),
    ),
  ).toMatchObject({
    accountId: "acc-1",
    inboxSource: INBOX_SOURCE_AUTOMATION,
    type: "INCOME",
  });
  const raw = inboxRecordParams(
    item({
      creditCardId: null,
      sourceText: "Visa Final 1234",
      tokenName: null,
    }),
  );

  expect(raw.inboxSource).toBe("Visa Final 1234");
  expect(raw.accountId).toBeUndefined();
  expect(raw.creditCardId).toBeUndefined();
});

it("SHOULD mark a reinvestment item with its source marker", () => {
  expect(
    inboxRecordParams(
      item({ source: "REINVESTMENT", sourceText: null, tokenName: null }),
    ).inboxSource,
  ).toBe(INBOX_SOURCE_REINVESTMENT);
});

it("SHOULD open the transaction modal over the transactions route", () => {
  openInboxRecordModal(item());

  expect(router.push).toHaveBeenCalledWith({
    params: inboxRecordParams(item()),
    pathname: "/financial/transaction/add_new_transaction",
  });
});

it("SHOULD open the record modal over the screen that asked for it (spec 165 F3)", () => {
  openInboxRecordModal(item(), "/financial/inbox");

  expect(router.push).toHaveBeenCalledWith({
    params: inboxRecordParams(item()),
    pathname: "/financial/inbox/add_new_transaction",
  });
});

it("SHOULD open the transfer form for a GOAL item AND the operation form for a contribution (spec 168)", () => {
  openInboxRecordModal(
    item({
      accountId: "acc-1",
      goal: {
        cameIn: 0,
        color: null,
        icon: null,
        id: "goal-1",
        month: "2026-12",
        name: "Emergency",
        needed: 1000,
        sources: [],
      },
      kind: "TRANSFER",
      source: "GOAL",
      toAccountId: "acc-2",
    }),
    "/financial/inbox",
  );

  expect(router.push).toHaveBeenLastCalledWith({
    params: expect.objectContaining({
      goalToAccountId: "acc-2",
      inboxItemId: "item-1",
    }),
    pathname: "/financial/inbox/add_new_transaction",
  });

  openInboxRecordModal(
    item({ assetId: "asset-1", kind: "CONTRIBUTION", source: "GOAL" }),
    "/financial/goals/detail/goal-1",
  );

  expect(router.push).toHaveBeenLastCalledWith({
    params: expect.objectContaining({ assetId: "asset-1" }),
    pathname: "/financial/goals/detail/goal-1/investment_operation",
  });
});

it("SHOULD mark the source of a GOAL item with the goal marker (spec 168)", () => {
  expect(inboxRecordParams(item({ source: "GOAL" })).inboxSource).toBe(
    "@source/goal",
  );
});
