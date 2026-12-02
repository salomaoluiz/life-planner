import TransactionDTO from "@application/dto/financial/TransactionDTO";
import { OwnerType } from "@domain/entities/user/OwnerEntity";

import { makeInvoice } from "../mocks/invoice.mocks";
import { favoriteMonthSummary } from "./favoriteMonthSummary";
import TransactionUIModel from "./TransactionUIModel";

function row(
  overrides: Partial<ConstructorParameters<typeof TransactionDTO>[0]> = {},
) {
  return new TransactionUIModel(
    new TransactionDTO({
      accountId: "fav",
      accountName: "Checking",
      category: "Food",
      categoryId: "cat-1",
      categoryName: "Food",
      date: new Date(2026, 10, 5).toISOString(),
      description: "Row",
      id: "tx",
      owner: "USER",
      ownerId: "user-id",
      type: "EXPENSE",
      value: "30.00",
      ...overrides,
    }),
  );
}

const NO_PROJECTIONS = { accountItems: [], cardGroups: [] };
const NO_CARDS = new Map<string, string>();

function summary(
  parts: Partial<Parameters<typeof favoriteMonthSummary>[0]> = {},
) {
  return favoriteMonthSummary({
    favoriteId: "fav",
    invoices: [],
    items: [],
    monthKey: "2026-11",
    paymentAccountByCardId: NO_CARDS,
    projections: NO_PROJECTIONS,
    ...parts,
  });
}

describe("account rows", () => {
  it("SHOULD sum income and expenses and the unpaid part of each", () => {
    const result = summary({
      items: [
        row({ id: "a", paid: true, type: "INCOME", value: "100.00" }),
        row({ id: "b", paid: false, type: "INCOME", value: "40.00" }),
        row({ id: "c", paid: false, type: "EXPENSE", value: "30.00" }),
        row({ id: "d", paid: true, type: "EXPENSE", value: "10.00" }),
      ],
    });

    expect(result).toMatchObject({
      balanceCents: 10000 + 4000 - 3000 - 1000,
      expenseCents: 4000,
      incomeCents: 14000,
      toPayCents: 3000,
      toReceiveCents: 4000,
    });
  });

  it("SHOULD ignore other accounts, card purchases and balance adjustments", () => {
    const result = summary({
      items: [
        row({ accountId: "other" }),
        row({ creditCardId: "card-1" }),
        row({ systemKey: "BALANCE_ADJUSTMENT" }),
      ],
    });

    expect(result.expenseCents).toBe(0);
    expect(result.incomeCents).toBe(0);
  });
});

describe("invoices", () => {
  it("SHOULD count an open invoice of a card the favorite pays as expense and to pay", () => {
    const result = summary({
      invoices: [makeInvoice()],
      paymentAccountByCardId: new Map([["card-1", "fav"]]),
    });

    expect(result.expenseCents).toBe(45000);
    expect(result.toPayCents).toBe(45000);
  });

  it("SHOULD count a paid invoice by the account it was paid from, not as to pay", () => {
    const result = summary({
      invoices: [
        makeInvoice({
          payment: {
            accountId: "fav",
            amount: 45000,
            method: "ACCOUNT",
            paidOn: "2026-11-05",
          },
          status: "PAID",
        }),
      ],
      paymentAccountByCardId: new Map([["card-1", "other"]]),
    });

    expect(result.expenseCents).toBe(45000);
    expect(result.toPayCents).toBe(0);
  });

  it("SHOULD ignore invoices paid by another account or outside the app", () => {
    const result = summary({
      invoices: [
        makeInvoice(),
        makeInvoice({
          payment: { amount: 45000, method: "EXTERNAL", paidOn: "2026-11-05" },
        }),
      ],
      paymentAccountByCardId: new Map([["card-1", "other"]]),
    });

    expect(result.expenseCents).toBe(0);
  });
});

it("SHOULD put the projected occurrences of the favorite on the projected pair only", () => {
  const result = summary({
    projections: {
      accountItems: [
        row({ isProjected: true, type: "INCOME", value: "50.00" }),
        row({ isProjected: true, type: "EXPENSE", value: "20.00" }),
        row({ accountId: "other", isProjected: true, value: "99.00" }),
      ],
      cardGroups: [],
    },
  });

  expect(result.projectedIncomeCents).toBe(5000);
  expect(result.projectedExpenseCents).toBe(2000);
  expect(result.incomeCents).toBe(0);
});

describe("projections of the month (fix-7)", () => {
  function projected(
    date: Date,
    overrides: Partial<ConstructorParameters<typeof TransactionDTO>[0]> = {},
  ) {
    return row({
      date: date.toISOString(),
      isProjected: true,
      type: "INCOME",
      value: "100.00",
      ...overrides,
    });
  }

  it("SHOULD count only the occurrences of the month, not the 2 months the endpoint sends before it", () => {
    const result = summary({
      monthKey: "2027-06",
      projections: {
        accountItems: [
          projected(new Date(2027, 3, 5)),
          projected(new Date(2027, 4, 5)),
          projected(new Date(2027, 5, 5)),
          projected(new Date(2027, 3, 5), { type: "EXPENSE", value: "80.00" }),
          projected(new Date(2027, 5, 5), { type: "EXPENSE", value: "80.00" }),
        ],
        cardGroups: [],
      },
    });

    expect(result.projectedIncomeCents).toBe(10000);
    expect(result.projectedExpenseCents).toBe(8000);
  });

  it("SHOULD skip the legs of a projected transfer", () => {
    const result = summary({
      monthKey: "2027-06",
      projections: {
        accountItems: [
          projected(new Date(2027, 5, 5), {
            excludeFromTotals: true,
            type: "EXPENSE",
          }),
          projected(new Date(2027, 5, 5), { excludeFromTotals: true }),
        ],
        cardGroups: [],
      },
    });

    expect(result.projectedExpenseCents).toBe(0);
    expect(result.projectedIncomeCents).toBe(0);
  });

  describe("projected card purchases", () => {
    function group(listDate: string, cardId = "card-1") {
      return {
        card: {
          color: "#000",
          id: cardId,
          owner: OwnerType.USER,
          ownerId: "user-id",
          title: "Card",
        },
        items: [
          projected(new Date(2027, 5, 5), {
            creditCardId: cardId,
            type: "EXPENSE",
            value: "60.00",
          }),
        ],
        listDate,
        referenceMonth: listDate.slice(0, 7),
      };
    }
    const payers = new Map([["card-1", "fav"]]);

    it("SHOULD count them WHEN the invoice is listed in the month and the favorite pays the card", () => {
      const result = summary({
        monthKey: "2027-06",
        paymentAccountByCardId: payers,
        projections: { accountItems: [], cardGroups: [group("2027-06-10")] },
      });

      expect(result.projectedExpenseCents).toBe(6000);
    });

    it("SHOULD NOT count them WHEN another account pays the card, the card has no payer or the invoice is in another month", () => {
      const cardGroups = [group("2027-06-10")];

      expect(
        summary({
          monthKey: "2027-06",
          paymentAccountByCardId: new Map([["card-1", "other"]]),
          projections: { accountItems: [], cardGroups },
        }).projectedExpenseCents,
      ).toBe(0);
      expect(
        summary({
          monthKey: "2027-06",
          projections: { accountItems: [], cardGroups },
        }).projectedExpenseCents,
      ).toBe(0);
      expect(
        summary({
          monthKey: "2027-07",
          paymentAccountByCardId: payers,
          projections: { accountItems: [], cardGroups },
        }).projectedExpenseCents,
      ).toBe(0);
    });
  });

  it("SHOULD put the projected in the result and keep the real figures (mixed month)", () => {
    const result = summary({
      items: [
        row({
          date: new Date(2027, 0, 5).toISOString(),
          id: "salary",
          paid: false,
          type: "INCOME",
          value: "10500.00",
        }),
      ],
      monthKey: "2027-01",
      projections: {
        accountItems: [
          projected(new Date(2027, 0, 6), {
            type: "EXPENSE",
            value: "3000.00",
          }),
        ],
        cardGroups: [],
      },
    });

    expect(result.incomeCents).toBe(1050000);
    expect(result.toReceiveCents).toBe(1050000);
    expect(result.projectedExpenseCents).toBe(300000);
    expect(result.balanceCents).toBe(1050000 - 300000);
  });
});
