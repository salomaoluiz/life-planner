import AccountDTO from "@application/dto/financial/AccountDTO";
import InboxItemDTO from "@application/dto/financial/InboxItemDTO";
import InboxListDTO from "@application/dto/financial/InboxListDTO";

import InboxGroupUIModel, { INBOX_GROUP_MAX_ROWS } from "./InboxUIModel";

const account = new AccountDTO({
  balance: 0,
  icon: "bank",
  id: "account-1",
  name: "Checking",
  owner: "USER",
  ownerId: "user-id",
  status: "ACTIVE",
});

function group(items: InboxItemDTO[], count = items.length) {
  return new InboxGroupUIModel(new InboxListDTO({ count, items }), {
    accounts: [account],
    languageTag: "en-US",
  });
}

function item(
  overrides: Partial<ConstructorParameters<typeof InboxItemDTO>[0]> = {},
) {
  return new InboxItemDTO({
    accountId: null,
    amount: 1234,
    categoryId: null,
    createdAt: "2026-12-16T15:02:11Z",
    creditCardId: null,
    currency: "BRL",
    date: new Date(2026, 11, 16, 12).toISOString(),
    description: "Padaria",
    id: "item-1",
    kind: "EXPENSE",
    missingFxCount: 0,
    month: null,
    owner: "USER",
    ownerId: "user-id",
    source: "API",
    sourceText: "Cartão Azul",
    tokenName: "iPhone Carteira",
    ...overrides,
  });
}

it("SHOULD be empty WHEN the count is zero", () => {
  const result = group([]);

  expect(result.isEmpty).toBe(true);
  expect(result.count).toBe(0);
  expect(result.hasMore).toBe(false);
});

it("SHOULD show at most 3 rows AND flag See all above 3", () => {
  const items = Array.from({ length: 5 }, (_, index) =>
    item({ description: `Item ${index}`, id: `item-${index}` }),
  );
  const result = group(items);

  expect(INBOX_GROUP_MAX_ROWS).toBe(3);
  expect(result.rows).toHaveLength(3);
  expect(result.rows[0].id).toBe("item-0");
  expect(result.count).toBe(5);
  expect(result.hasMore).toBe(true);
  expect(group(items.slice(0, 3)).hasMore).toBe(false);
});

it("SHOULD map an expense API row with the token name AND the source text", () => {
  const row = group([item()]).rows[0];

  expect(row).toMatchObject({
    amount: 1234,
    amountType: "EXPENSE",
    currency: "BRL",
    description: "Padaria",
    detailText: "Cartão Azul",
    icon: "arrow-down",
    missingFxCount: 0,
    sourceKey: "financial.inbox.source.api",
    tokenName: "iPhone Carteira",
    tone: "expense",
  });
  expect(row.dateText).toMatch(/16/);
  expect(row.value.id).toBe("item-1");
});

it("SHOULD map an income row AND use the account name as the detail", () => {
  const row = group([
    item({
      accountId: "account-1",
      amount: 5000,
      description: "Reembolso",
      kind: "INCOME",
      sourceText: null,
      tokenName: null,
    }),
  ]).rows[0];

  expect(row).toMatchObject({
    amountType: "INCOME",
    detailText: "Checking",
    icon: "arrow-up",
    tone: "income",
  });
});

it("SHOULD label a reinvestment item AND fall back to the source text", () => {
  const reinvestment = group([
    item({
      description: "Reinvestment Dec 2026",
      source: "REINVESTMENT",
      sourceText: null,
      tokenName: null,
    }),
  ]).rows[0];
  const raw = group([item({ sourceText: "Visa Final 1234", tokenName: null })])
    .rows[0];

  expect(reinvestment).toMatchObject({
    detailText: undefined,
    sourceKey: "financial.inbox.source.reinvestment",
    tokenName: undefined,
  });
  expect(raw).toMatchObject({
    detailText: "Visa Final 1234",
    tokenName: undefined,
  });
});

it("SHOULD map a GOAL row with the goal icon, the accent tone AND Skip this month (spec 168)", () => {
  const row = group([
    item({
      goal: {
        cameIn: 0,
        color: "#336699",
        icon: "shield-outline",
        id: "goal-1",
        month: "2026-12",
        name: "Emergency",
        needed: 1000,
        sources: [],
      },
      source: "GOAL",
    }),
  ]).rows[0];

  expect(row).toMatchObject({
    discardKey: "financial.goals.skip",
    discardSheetKey: "financial.goals.skip",
    icon: "shield-outline",
    iconColor: "#336699",
    sourceKey: "financial.inbox.source.goal",
    tone: "accent",
  });

  const plain = group([item()]).rows[0];

  expect(plain).toMatchObject({
    discardKey: "financial.inbox.discard",
    discardSheetKey: "financial.inbox.actionSheet.discard",
    iconColor: undefined,
  });
  expect(group([item({ source: "GOAL" })]).rows[0].icon).toBe(
    "piggy-bank-outline",
  );
});

describe("upcoming origins (spec 172 FR 13)", () => {
  const origin = {
    amount: 800000,
    color: null,
    count: 2,
    current: { inboxItemId: null, month: "2026-12", state: "OPEN" as const },
    estimated: false,
    firstMonth: "2027-01",
    icon: null,
    lastMonth: "2027-02",
    name: "Car",
    next: { amount: 400000, date: "2027-01-10T03:00:00.000Z", key: "k-1" },
    originId: "fin-1",
    ownerId: "user-id",
    source: "FINANCING" as const,
  };

  function withOrigins(
    items: InboxItemDTO[],
    origins: (typeof origin)[],
    count = items.length,
  ) {
    return new InboxGroupUIModel(
      new InboxListDTO({ count, items, upcomingOrigins: origins }),
      { accounts: [account], languageTag: "en-US" },
    );
  }

  it("SHOULD give the line to the first open row of an origin only", () => {
    const first = item({ financingId: "fin-1", id: "a", source: "FINANCING" });
    const second = item({ financingId: "fin-1", id: "b", source: "FINANCING" });
    const model = withOrigins([first, second], [origin]);
    const rows = model.rows;

    expect(model.lineFor(rows[0])?.count).toBe(2);
    expect(model.lineFor(rows[1])).toBeNull();
  });

  it("SHOULD give an automation row no line", () => {
    const model = withOrigins([item({ id: "api" })], [origin]);

    expect(model.lineFor(model.rows[0])).toBeNull();
  });

  it("SHOULD list upcoming-only origins without raising the counter AND stay visible", () => {
    const model = withOrigins([], [origin]);

    expect(model.count).toBe(0);
    expect(model.isEmpty).toBe(false);
    expect(model.upcomingOnly.map((card) => card.key)).toEqual([
      "FINANCING:fin-1",
    ]);
  });

  it("SHOULD cap rows plus upcoming-only cards at 3", () => {
    const rows = [1, 2, 3].map((index) => item({ id: `api-${index}` }));

    expect(withOrigins(rows, [origin]).upcomingOnly).toEqual([]);
  });
});
