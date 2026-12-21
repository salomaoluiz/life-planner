import CardInvoiceModel from "./CardInvoiceModel";
import { InvoiceModel } from "./CreditCardOverviewModel";

const invoice = {
  amount: 31280,
  amountDue: 31280,
  closingDate: "2027-01-08",
  dueDate: "2027-01-15",
  inboxAmount: 20340,
  inboxCount: 2,
  paymentDate: "2027-01-15",
  periodEnd: "2027-01-08",
  periodStart: "2026-12-09",
  projectedAmount: 20340,
  projectedCount: 2,
  projectedTotal: 51620,
  referenceMonth: "2027-01",
  status: "OPEN",
};

describe('invoice with open "To record" items (spec 166 FR 9)', () => {
  it("SHOULD read inboxAmount and inboxCount, defaulting to 0", () => {
    expect(InvoiceModel.fromJSON(invoice)).toMatchObject({
      inboxAmount: 20340,
      inboxCount: 2,
    });
    expect(
      InvoiceModel.fromJSON({
        ...invoice,
        inboxAmount: undefined,
        inboxCount: undefined,
      }),
    ).toMatchObject({ inboxAmount: 0, inboxCount: 0 });
  });

  it("SHOULD read the items of the invoice detail", () => {
    const model = CardInvoiceModel.fromJSON({
      card: {
        color: "#000",
        id: "c1",
        owner: "USER",
        ownerId: "u1",
        title: "Azul",
      },
      inbox: [
        {
          amount: 15800,
          createdAt: "2026-12-16T12:00:00.000Z",
          creditCardId: "c1",
          currency: "BRL",
          date: "2026-12-16",
          description: "Restaurante Sabor",
          id: "item-1",
          kind: "EXPENSE",
          owner: "USER",
          ownerId: "u1",
          source: "API",
        },
      ],
      invoice,
      purchases: [],
    });

    expect(model.inbox).toHaveLength(1);
    expect(model.inbox[0]).toMatchObject({ amount: 15800, id: "item-1" });
    expect(
      CardInvoiceModel.fromJSON({
        card: {
          color: "#000",
          id: "c1",
          owner: "USER",
          ownerId: "u1",
          title: "Azul",
        },
        invoice,
        purchases: [],
      }).inbox,
    ).toEqual([]);
  });
});
