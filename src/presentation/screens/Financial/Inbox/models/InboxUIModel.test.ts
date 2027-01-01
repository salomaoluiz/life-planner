import AccountDTO from "@application/dto/financial/AccountDTO";
import CreditCardDTO from "@application/dto/financial/CreditCardDTO";
import InboxItemDTO from "@application/dto/financial/InboxItemDTO";
import InboxListDTO from "@application/dto/financial/InboxListDTO";
import OwnerDTO from "@application/dto/user/OwnerDTO";
import { OwnerType } from "@domain/entities/user/OwnerEntity";

import InboxUIModel, { InboxItemUIModel } from "./InboxUIModel";

const accounts = [
  new AccountDTO({
    balance: 0,
    icon: "bank",
    id: "account-1",
    name: "Checking",
    owner: "USER",
    ownerId: "user-id",
    status: "ACTIVE",
  }),
];

const cards = [
  new CreditCardDTO({
    brand: "VISA",
    closingDay: 10,
    color: "#112233",
    dueDay: 20,
    id: "card-1",
    limit: 100000,
    owner: "USER",
    ownerId: "user-id",
    status: "ACTIVE",
    title: "Card Blue",
  }),
];

const owners = [
  new OwnerDTO({ id: "user-id", name: "Test User", type: OwnerType.USER }),
  new OwnerDTO({
    archived: true,
    id: "family-old",
    name: "Old Family",
    type: OwnerType.FAMILY,
  }),
];

const context = { accounts, cards, languageTag: "en-US", owners };

function isoOf(day: number, month = 11) {
  return new Date(2026, month, day, 12).toISOString();
}

function item(
  overrides: Partial<ConstructorParameters<typeof InboxItemDTO>[0]> = {},
) {
  return new InboxItemDTO({
    accountId: null,
    amount: 2340,
    categoryId: null,
    createdAt: "2026-12-16T15:00:00Z",
    creditCardId: null,
    currency: "BRL",
    date: isoOf(16),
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

function list(items: InboxItemDTO[], count = items.length) {
  return new InboxListDTO({ count, items });
}

describe("InboxUIModel", () => {
  it("SHOULD be empty WHEN there are no items AND expose the BRL currency", () => {
    const model = new InboxUIModel(list([]), context);

    expect(model.isEmpty).toBe(true);
    expect(model.groups).toEqual([]);
    expect(model.readOnly).toBe(false);
    expect(model.count).toBe(0);
    expect(model.outTotal).toBe(0);
    expect(model.inTotal).toBe(0);
    expect(model.currency).toBe("BRL");
  });

  it("SHOULD list a financing installment in its origin card WITH the Financing chip (spec 167)", () => {
    const model = new InboxUIModel(
      list([
        item({
          description: "Carro · parcela 1 de 25",
          financingId: "financing-1",
          id: "financing-item",
          source: "FINANCING",
        }),
      ]),
      context,
    );

    expect(model.groups).toHaveLength(0);
    expect(model.cards).toHaveLength(1);
    expect(model.cards[0].key).toBe("FINANCING:financing-1");
    expect(model.cards[0].rows.map((row) => row.value.id)).toEqual([
      "financing-item",
    ]);
    expect(model.cards[0].rows[0].chipKey).toBe(
      "financial.inbox.source.financing",
    );
    expect(model.outTotal).toBe(2340);
  });

  it("SHOULD put Reinvestment in its card THEN the API items by date ascending", () => {
    const model = new InboxUIModel(
      list([
        item({
          date: isoOf(16),
          description: "Padaria",
          id: "api-16",
        }),
        item({
          amount: 30000,
          date: isoOf(31),
          description: "Reinvestment Dec 2026",
          id: "reinv",
          kind: "EXPENSE",
          source: "REINVESTMENT",
        }),
        item({
          amount: 20000,
          date: isoOf(15),
          description: "Refund",
          id: "api-15",
          kind: "INCOME",
        }),
      ]),
      context,
    );

    expect(model.isEmpty).toBe(false);
    expect(model.count).toBe(3);
    expect(model.groups.map((group) => group.key)).toEqual([
      "date-2026-12-15",
      "date-2026-12-16",
    ]);
    expect(model.cards[0]).toMatchObject({
      source: "REINVESTMENT",
      titleKey: "financial.inbox.source.reinvestment",
    });
    expect(model.cards[0].rows.map((row) => row.id)).toEqual(["reinv"]);
    expect(model.groups[0].title).toBe("Tue, 15 Dec");
    expect(model.groups[1].title).toBe("Wed, 16 Dec");
    expect(model.groups[1].rows.map((row) => row.id)).toEqual(["api-16"]);
    expect(model.groups[0].rows[0].id).toBe("api-15");
  });

  it("SHOULD keep the API items of the same date together in their order", () => {
    const model = new InboxUIModel(
      list([
        item({ date: isoOf(16), id: "api-1" }),
        item({ date: isoOf(16), description: "Mercado", id: "api-2" }),
      ]),
      context,
    );

    expect(model.groups).toHaveLength(1);
    expect(model.groups[0].rows.map((row) => row.id)).toEqual([
      "api-1",
      "api-2",
    ]);
  });

  it("SHOULD total the expense AND income amounts by kind", () => {
    const model = new InboxUIModel(
      list([
        item({ amount: 2340, id: "expense-1", kind: "EXPENSE" }),
        item({ amount: 20000, id: "income-1", kind: "INCOME" }),
        item({
          amount: 30000,
          id: "reinv",
          kind: "EXPENSE",
          source: "REINVESTMENT",
        }),
      ]),
      context,
    );

    expect(model.outTotal).toBe(32340);
    expect(model.inTotal).toBe(20000);
    expect(model.rows).toHaveLength(3);
  });

  it("SHOULD mark the screen read-only WHEN any item belongs to an archived family", () => {
    const model = new InboxUIModel(
      list([
        item({ id: "active" }),
        item({ id: "old", owner: "FAMILY", ownerId: "family-old" }),
      ]),
      context,
    );

    expect(model.readOnly).toBe(true);
    expect(model.rows[0].readOnly).toBe(false);
    expect(model.rows[1].readOnly).toBe(true);
  });
});

describe("InboxItemUIModel", () => {
  function row(dto: InboxItemDTO) {
    return new InboxItemUIModel(dto, context);
  }

  it("SHOULD map an API expense with the token name, the suggested card AND the colored amount", () => {
    const result = row(item({ creditCardId: "card-1" }));

    expect(result).toMatchObject({
      amount: 2340,
      amountType: "EXPENSE",
      chipKey: undefined,
      chipText: "iPhone Carteira",
      currency: "BRL",
      dateText: "Dec 16",
      description: "Padaria",
      detailText: "Card Blue",
      icon: "arrow-down",
      id: "item-1",
      missingFxCount: 0,
      readOnly: false,
      source: "API",
      sourceTone: "neutral",
      subtitle: "Dec 16 · Card Blue",
      tone: "expense",
    });
    expect(result.value.id).toBe("item-1");
  });

  it("SHOULD map an API income using the suggested account name", () => {
    const result = row(
      item({
        accountId: "account-1",
        amount: 20000,
        kind: "INCOME",
        sourceText: null,
        tokenName: null,
      }),
    );

    expect(result).toMatchObject({
      amount: 20000,
      amountType: "INCOME",
      chipKey: "financial.inbox.source.api",
      chipText: undefined,
      detailText: "Checking",
      icon: "arrow-up",
      subtitle: "Dec 16 · Checking",
      tone: "income",
    });
  });

  it("SHOULD fall back to the raw source text WHEN the card or account is not known", () => {
    expect(
      row(item({ creditCardId: "missing-card", sourceText: "Visa Final 1234" }))
        .detailText,
    ).toBe("Visa Final 1234");
    expect(
      row(item({ accountId: "missing-account", sourceText: "Wallet" }))
        .detailText,
    ).toBe("Wallet");
  });

  it("SHOULD have no detail WHEN neither source nor source text exists", () => {
    const result = row(
      item({ accountId: null, creditCardId: null, sourceText: null }),
    );

    expect(result.detailText).toBeUndefined();
    expect(result.subtitle).toBe("Dec 16");
  });

  it("SHOULD label a reinvestment item with its source key, accent tone AND missing FX count", () => {
    const result = row(
      item({
        description: "Reinvestment Dec 2026",
        missingFxCount: 2,
        source: "REINVESTMENT",
        sourceText: null,
        tokenName: null,
      }),
    );

    expect(result).toMatchObject({
      chipKey: "financial.inbox.source.reinvestment",
      chipText: undefined,
      missingFxCount: 2,
      source: "REINVESTMENT",
      sourceTone: "accent",
      subtitle: "Dec 16",
    });
  });

  it("SHOULD show the goal icon, the route, the skip label AND count a GOAL item in the outflow (spec 168, fix 16)", () => {
    const goalItem = item({
      accountId: "account-1",
      amount: 88500,
      goal: {
        cameIn: 0,
        color: "#336699",
        icon: "shield-outline",
        id: "goal-1",
        month: "2026-12",
        name: "Emergency",
        needed: 88500,
        sources: [{ id: "asset-1", kind: "ASSET", name: "Bond" }],
      },
      kind: "CONTRIBUTION",
      source: "GOAL",
      tokenName: null,
    });
    const result = row(goalItem);

    expect(result).toMatchObject({
      chipKey: "financial.inbox.source.goal",
      discardKey: "financial.goals.skip",
      icon: "shield-outline",
      iconColor: "#336699",
      sourceTone: "accent",
      tone: "accent",
    });
    expect(
      new InboxUIModel(
        new InboxListDTO({ count: 1, items: [goalItem] }),
        context,
      ).outTotal,
    ).toBe(88500);
  });

  it("SHOULD sum CONTRIBUTION AND TRANSFER goal items with expenses in the outflow, never in the inflow (fix 16)", () => {
    const contribution = item({
      amount: 88500,
      id: "g-1",
      kind: "CONTRIBUTION",
      source: "GOAL",
    });
    const transfer = item({
      amount: 346200,
      id: "g-2",
      kind: "TRANSFER",
      source: "GOAL",
    });
    const expense = item({ amount: 2340, id: "e-1" });
    const income = item({ amount: 5000, id: "i-1", kind: "INCOME" });

    const goalsOnly = new InboxUIModel(list([contribution, transfer]), context);
    const mixed = new InboxUIModel(
      list([contribution, transfer, expense, income]),
      context,
    );

    expect(goalsOnly.outTotal).toBe(434700);
    expect(goalsOnly.inTotal).toBe(0);
    expect(mixed.outTotal).toBe(437040);
    expect(mixed.inTotal).toBe(5000);
  });

  it("SHOULD name the route of a transfer GOAL item with both accounts AND tolerate a missing one", () => {
    const transfer = item({
      accountId: "account-1",
      goal: undefined,
      kind: "TRANSFER",
      source: "GOAL",
      toAccountId: "account-1",
    });

    expect(row(transfer).subtitle).toBe("Dec 16 · Checking → Checking");
    expect(
      row({ ...transfer, accountId: null, toAccountId: undefined } as never)
        .subtitle,
    ).toBe("Dec 16");
    expect(row(item({ source: "GOAL" })).icon).toBe("piggy-bank-outline");
    expect(row(item()).discardKey).toBe("financial.inbox.discard");
    expect(row(item()).icon).toBe("arrow-down");
  });

  it("SHOULD mark an item of an archived family as read-only", () => {
    const result = row(item({ owner: "FAMILY", ownerId: "family-old" }));

    expect(result.readOnly).toBe(true);
  });
});

describe("origin cards (spec 172)", () => {
  function origin(overrides: Record<string, unknown>) {
    return {
      amount: 800000,
      color: null,
      count: 2,
      current: { inboxItemId: null, month: "2026-12", state: "NONE" },
      estimated: false,
      firstMonth: "2027-01",
      icon: null,
      lastMonth: "2027-02",
      name: "Car",
      next: { amount: 400000, date: "2027-01-10T03:00:00.000Z", key: "k-1" },
      originId: "fin-up",
      ownerId: "user-id",
      source: "FINANCING",
      ...overrides,
    };
  }

  it("SHOULD give an origin with upcoming items AND no open item an upcoming-only card, after the open ones", () => {
    const model = new InboxUIModel(
      new InboxListDTO({
        count: 1,
        items: [
          item({ financingId: "fin-open", id: "open", source: "FINANCING" }),
        ],
        upcomingOrigins: [
          origin({ originId: "fin-up" }),
          origin({ count: 12, originId: "fin-open" }),
        ] as never,
      }),
      context,
    );

    expect(model.cards.map((card) => card.key)).toEqual([
      "FINANCING:fin-open",
      "FINANCING:fin-up",
    ]);
    expect(model.cards[0].line?.count).toBe(12);
    expect(model.cards[1]).toMatchObject({ rows: [], upcomingOnly: true });
    expect(model.cards[1].line?.count).toBe(1);
    expect(model.count).toBe(1);
    expect(model.isEmpty).toBe(false);
  });

  it("SHOULD skip an origin with nothing upcoming", () => {
    const model = new InboxUIModel(
      new InboxListDTO({
        count: 0,
        items: [],
        upcomingOrigins: [origin({ count: 0, next: null })] as never,
      }),
      context,
    );

    expect(model.cards).toEqual([]);
    expect(model.isEmpty).toBe(true);
  });
});
