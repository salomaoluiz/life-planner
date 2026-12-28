import FinancialInboxModel from "./FinancialInboxModel";
import FinancialInboxUpcomingModel from "./FinancialInboxUpcomingModel";

const origin = {
  amount: 4643460,
  color: null,
  count: 12,
  current: { inboxItemId: "item-1", month: "2026-12", state: "OPEN" },
  estimated: false,
  firstMonth: "2027-01",
  icon: "home",
  lastMonth: "2027-12",
  name: "Apartment",
  next: { amount: 393610, date: "2027-01-10", key: "FINANCING:fin-1:2027-01" },
  originId: "fin-1",
  ownerId: "owner-1",
  source: "FINANCING",
};

describe("FinancialInboxUpcomingModel", () => {
  it("SHOULD parse a full payload with money in cents AND calendar dates", () => {
    const result = FinancialInboxUpcomingModel.fromJSON({
      from: "2027-01",
      fxMissingCount: 1,
      items: [
        {
          accountId: "acc-1",
          amount: 393610,
          date: "2027-01-10",
          description: "Apartment · installment 15 of 360",
          estimated: false,
          financing: { amortization: 125000, fees: 5000, interest: 263610 },
          key: "FINANCING:fin-1:2027-01",
          kind: "EXPENSE",
          month: "2027-01",
          originId: "fin-1",
          owner: "USER",
          ownerId: "owner-1",
          source: "FINANCING",
        },
      ],
      origins: [origin, { ...origin, name: null, next: null, originId: "o2" }],
      to: "2027-12",
      totals: {
        amount: 393610,
        byMonth: [
          {
            amount: 393610,
            bySource: { FINANCING: 393610 },
            count: 1,
            month: "2027-01",
          },
        ],
        bySource: { FINANCING: 393610, GOAL: 0, REINVESTMENT: 0 },
        count: 1,
      },
    });

    expect(result.items[0]).toMatchObject({
      amount: 393610,
      assetId: null,
      financing: { amortization: 125000, fees: 5000, interest: 263610 },
      key: "FINANCING:fin-1:2027-01",
      toAccountId: null,
    });
    expect(new Date(result.items[0].date).getDate()).toBe(10);
    expect(result.origins[0].next?.amount).toBe(393610);
    expect(result.origins[1]).toMatchObject({ name: null, next: null });
    expect(result.totals.byMonth[0].bySource).toEqual({
      FINANCING: 393610,
      GOAL: 0,
      REINVESTMENT: 0,
    });
    expect(result.fxMissingCount).toBe(1);
  });

  it("SHOULD parse an empty payload AND expose an empty result", () => {
    const parsed = FinancialInboxUpcomingModel.fromJSON({});

    expect(parsed).toEqual(FinancialInboxUpcomingModel.empty());
    expect(parsed.items).toEqual([]);
    expect(parsed.totals.count).toBe(0);
  });
});

describe("FinancialInboxUpcomingModel defaults", () => {
  it("SHOULD fill every missing field of an item AND of an origin with its default", () => {
    const parsed = FinancialInboxUpcomingModel.fromJSON({
      items: [{ date: "2027-01-10" }],
      origins: [{}],
      totals: { byMonth: [{}] },
    });

    expect(parsed.items[0]).toMatchObject({
      accountId: null,
      amount: 0,
      description: "",
      estimated: false,
      financing: undefined,
      key: "",
      originId: "",
    });
    expect(parsed.origins[0]).toMatchObject({
      amount: 0,
      color: null,
      current: { inboxItemId: null, month: "", state: "NONE" },
      estimated: false,
      name: null,
      next: null,
      originId: "",
    });
    expect(parsed.totals.byMonth[0]).toEqual({
      amount: 0,
      bySource: { FINANCING: 0, GOAL: 0, REINVESTMENT: 0 },
      count: 0,
      month: "",
    });
  });

  it("SHOULD default the financing split AND the next item fields to zero", () => {
    const item = FinancialInboxUpcomingModel.itemFromJSON({
      date: "2027-01-10",
      financing: {},
    });
    const [origin] = FinancialInboxUpcomingModel.originsFromJSON([
      { next: { date: "2027-01-10" } },
    ]);

    expect(item.financing).toEqual({ amortization: 0, fees: 0, interest: 0 });
    expect(origin.next).toMatchObject({ amount: 0, key: "" });
  });

  it("SHOULD treat a non-array origins payload as empty", () => {
    expect(FinancialInboxUpcomingModel.originsFromJSON("x")).toEqual([]);
  });
});

describe("FinancialInboxModel upcoming support (spec 172)", () => {
  it("SHOULD use the key as id for an upcoming row AND keep its flags", () => {
    const item = FinancialInboxModel.fromJSON({
      amount: 100,
      date: "2027-01-10",
      key: "GOAL:goal-1:2027-01",
      kind: "TRANSFER",
      month: "2027-01",
      originId: "goal-1",
      source: "GOAL",
      upcoming: true,
    });

    expect(item).toMatchObject({
      id: "GOAL:goal-1:2027-01",
      key: "GOAL:goal-1:2027-01",
      originId: "goal-1",
      upcoming: true,
    });
  });

  it("SHOULD keep old payloads working: a stored item has no upcoming flag AND the list has no origins", () => {
    const list = FinancialInboxModel.listFromJSON({
      count: 1,
      items: [{ date: "2026-12-10", id: "item-1", kind: "EXPENSE" }],
    });

    expect(list.items[0].upcoming).toBeUndefined();
    expect(list.items[0].id).toBe("item-1");
    expect(list.upcomingOrigins).toEqual([]);
  });

  it("SHOULD parse the upcoming origins of the list", () => {
    const list = FinancialInboxModel.listFromJSON({
      count: 0,
      items: [],
      upcomingOrigins: [origin],
    });

    expect(list.upcomingOrigins[0]).toMatchObject({
      count: 12,
      current: { state: "OPEN" },
      originId: "fin-1",
    });
  });
});
