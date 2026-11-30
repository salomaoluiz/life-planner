import CardInvoiceDTO from "@application/dto/financial/CardInvoiceDTO";
import { InvoiceDTO } from "@application/dto/financial/CreditCardOverviewDTO";
import { InvoiceCreditEntity } from "@domain/entities/financial/CardInvoiceEntity";

import CardInvoiceUIModel from "../models/CardInvoiceUIModel";

function makeInvoice(
  overrides: Partial<ConstructorParameters<typeof InvoiceDTO>[0]> = {},
  credits: InvoiceCreditEntity[] = [],
) {
  return new CardInvoiceUIModel(makeInvoiceDTO(overrides, 2, credits));
}

function makeInvoiceDTO(
  overrides: Partial<ConstructorParameters<typeof InvoiceDTO>[0]> = {},
  purchases = 2,
  credits: InvoiceCreditEntity[] = [],
) {
  return new CardInvoiceDTO({
    card: {
      color: "#2B3A8C",
      id: "card-1",
      lastDigits: "1234",
      owner: "USER" as never,
      ownerId: "user-id",
      title: "Main card",
    },
    credits,
    invoice: new InvoiceDTO({
      amount: 45000,
      amountDue: 45000,
      carryIn: 0,
      closingDate: "2026-10-31",
      dueDate: "2026-11-10",
      earlyPaid: 0,
      listDate: "2026-11-05",
      net: 45000,
      paymentAfterDue: false,
      paymentDate: "2026-11-05",
      periodEnd: "2026-10-31",
      periodStart: "2026-10-01",
      referenceMonth: "2026-10",
      status: "CLOSED",
      total: 45000,
      ...overrides,
    }),
    purchases: [
      {
        category: "Food",
        categoryIcon: "cart",
        categoryIconColor: "#2E7D32",
        categoryId: "cat-1",
        date: "2026-10-02",
        description: "Market",
        id: "purchase-1",
        ownerId: "user-id",
        prepaid: true,
        value: 25000,
      },
      {
        category: "Transport",
        categoryId: "cat-2",
        date: "2026-10-28",
        description: "Fuel",
        id: "purchase-2",
        installmentCount: 10,
        installmentNumber: 3,
        ownerId: "user-id",
        value: 20000,
      },
    ].slice(0, purchases),
  });
}

// An invoice with 800 projected in one stored purchase (spec 096): 45000 effective, 45800 projected total.
function makeInvoiceWithProjected(
  overrides: Partial<ConstructorParameters<typeof InvoiceDTO>[0]> = {},
  recurrenceId?: string,
) {
  const dto = makeInvoiceDTO({
    projectedAmount: 800,
    projectedCount: 1,
    projectedTotal: 45800,
    ...overrides,
  });

  return new CardInvoiceUIModel(
    new CardInvoiceDTO({
      card: dto.card,
      credits: dto.credits,
      invoice: dto.invoice,
      purchases: [
        ...dto.purchases,
        {
          category: "Subscriptions",
          categoryId: "cat-3",
          date: "2026-10-25",
          description: "Youtube Premium",
          id: "purchase-3",
          ownerId: "user-id",
          projected: true,
          recurrenceId,
          value: 800,
        },
      ],
    }),
  );
}

// Spec 130: 2 plain purchases around a split of 5 parts (28000 in all, adjustment of -440 last). `matched` parts of the
// split are returned (a filtered invoice returns fewer than 5).
function makeInvoiceWithSplit(matched = 5, splits = true) {
  const dto = makeInvoiceDTO({}, 2);
  function part(position: number, value: number) {
    return {
      category: position === 4 ? "Adjustment" : `Cat ${position}`,
      categoryIcon: "cart",
      categoryIconColor: "#2E7D32",
      categoryId: `cat-s${position}`,
      date: "2026-10-24",
      description: "Market",
      descriptionInherited: true,
      id: `part-${position}`,
      ownerId: "user-id",
      splitId: "split-1",
      splitPosition: position,
      value,
    };
  }
  const parts = [
    part(0, 12000),
    part(1, 5000),
    part(2, 7000),
    part(3, 4440),
    part(4, -440),
  ].slice(0, matched);

  return new CardInvoiceUIModel(
    new CardInvoiceDTO({
      ...dto,
      purchaseCount: 3,
      purchases: [dto.purchases[0], ...[...parts].reverse(), dto.purchases[1]],
      splits: splits
        ? {
            "split-1": {
              date: "2026-10-24",
              description: "Market",
              matchedCount: matched,
              matchedTotal: parts.reduce((sum, p) => sum + p.value, 0),
              partCount: 5,
              total: 28000,
            },
          }
        : undefined,
    }),
  );
}

export {
  makeInvoice,
  makeInvoiceDTO,
  makeInvoiceWithProjected,
  makeInvoiceWithSplit,
};
