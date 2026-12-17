import FinancialInboxModel from "./FinancialInboxModel";

const payload = {
  accountId: null,
  amount: 1234,
  categoryId: "cat-1",
  createdAt: "2026-12-16T15:02:11Z",
  creditCardId: "card-1",
  currency: "USD",
  date: "2026-12-16",
  description: "Padaria",
  id: "item-1",
  kind: "EXPENSE",
  missingFxCount: 0,
  month: null,
  owner: "FAMILY",
  ownerId: "owner-1",
  source: "API",
  sourceText: "Cartão Azul",
  tokenName: "iPhone Carteira",
};

it("SHOULD map an inbox item keeping cents AND the local calendar day as an ISO instant", () => {
  const item = FinancialInboxModel.fromJSON(payload);

  expect(item).toMatchObject({
    ...payload,
    currency: "USD",
    date: expect.stringMatching(/^2026-12-16T/),
    owner: "FAMILY",
  });
});

it("SHOULD tolerate missing fields AND an unknown currency", () => {
  const item = FinancialInboxModel.fromJSON({
    date: "2026-12-16",
    id: "item-1",
  });

  expect(item).toMatchObject({
    accountId: null,
    amount: 0,
    categoryId: null,
    creditCardId: null,
    currency: "BRL",
    missingFxCount: 0,
    month: null,
    sourceText: null,
    tokenName: null,
  });
});

it("SHOULD map the list AND its count, defaulting the count to the list length", () => {
  expect(
    FinancialInboxModel.listFromJSON({
      count: 3,
      items: [payload],
    }),
  ).toMatchObject({ count: 3, items: [{ id: "item-1" }] });
  expect(FinancialInboxModel.listFromJSON({ items: [payload] })).toMatchObject({
    count: 1,
  });
  expect(FinancialInboxModel.listFromJSON({})).toEqual({ count: 0, items: [] });
});

it("SHOULD read the count response", () => {
  expect(FinancialInboxModel.countFromJSON({ count: 4 })).toBe(4);
  expect(FinancialInboxModel.countFromJSON({})).toBe(0);
});
