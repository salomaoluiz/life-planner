import TripSettlementModel from "./TripSettlementModel";
import TripSplitModel from "./TripSplitModel";

const item = {
  amount: 50000,
  amountBrl: 50000,
  canEdit: true,
  currency: "BRL",
  date: "2027-03-22",
  financeMode: "CREATE",
  from: "GROUP:g1",
  fromTravelerIds: ["t1", "t2"],
  fxRate: null,
  fxRateSource: null,
  id: "s-1",
  internal: false,
  kind: "PAYMENT",
  note: null,
  to: "HOUSEHOLD",
  toTravelerIds: ["t0"],
  transaction: {
    accountId: "a-1",
    accountName: "Checking",
    id: "row-1",
    redacted: false,
  },
};
const split = {
  available: true,
  enabled: true,
  groups: [],
  settlement: {
    allSettled: false,
    count: 1,
    leftToSettle: 5,
    paid: 0,
    received: 5,
  },
};

describe("TripSettlementModel", () => {
  it("SHOULD map a settlement with its finance row", () => {
    expect(TripSettlementModel.toItem(item)).toEqual(item);
  });

  it("SHOULD keep a foreign rate AND the overpaid flag, and read a missing row as null", () => {
    expect(
      TripSettlementModel.toItem({
        ...item,
        currency: "USD",
        fxRate: "5.6",
        fxRateSource: "AWESOMEAPI",
        overpaid: true,
        transaction: null,
      }),
    ).toMatchObject({ fxRate: "5.6", overpaid: true, transaction: null });
  });

  it("SHOULD default the optional fields", () => {
    expect(
      TripSettlementModel.toItem({
        amount: 1,
        amountBrl: 1,
        currency: "BRL",
        date: "d",
        financeMode: "NONE",
        id: "x",
        kind: "WAIVED",
        transaction: { id: "r" },
      }),
    ).toMatchObject({
      canEdit: true,
      from: null,
      fromTravelerIds: [],
      internal: false,
      note: null,
      to: null,
      transaction: { accountId: null, accountName: null, redacted: false },
    });
  });

  it("SHOULD map a page, a summary, a write and a waive", () => {
    expect(
      TripSettlementModel.toPage({ items: [item], nextCursor: "c" }),
    ).toMatchObject({
      nextCursor: "c",
    });
    expect(TripSettlementModel.toPage({}).items).toEqual([]);
    expect(
      TripSettlementModel.toSummary({
        allSettled: true,
        count: 2,
        last: { amountBrl: 5, date: "d", from: "a", id: "x", to: "b" },
        leftToSettle: 0,
        paid: 1,
        received: 2,
        suggestion: [{ amount: 3, from: "a", to: "b" }],
      }),
    ).toEqual({
      allSettled: true,
      count: 2,
      last: { amountBrl: 5, date: "d", from: "a", id: "x", to: "b" },
      leftToSettle: 0,
      paid: 1,
      received: 2,
      suggestion: [{ amount: 3, from: "a", to: "b" }],
    });
    expect(TripSettlementModel.toSummary({}).last).toBeNull();
    expect(
      TripSplitModel.toSettlementWrite({ item, split }).split.settlement?.count,
    ).toBe(1);
    expect(
      TripSplitModel.toSettlementWaive({ items: [item], split }).items,
    ).toHaveLength(1);
  });

  it("SHOULD map the link candidates with their lookups", () => {
    const candidates = TripSettlementModel.toCandidates({
      items: [
        {
          accountId: "a",
          categoryId: "c",
          date: "2027-03-22",
          description: "Pix",
          id: "row-1",
          value: 500,
        },
      ],
      lookups: { accounts: { a: { name: "Checking" } }, categories: {} },
    });

    expect(candidates.items[0].value).toBe(500);
    expect(candidates.accounts.a.name).toBe("Checking");
    expect(TripSettlementModel.toCandidates({})).toEqual({
      accounts: {},
      categories: {},
      items: [],
    });
  });
});
