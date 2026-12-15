import TripSplitModel from "./TripSplitModel";

const item = {
  amount: 190000,
  amountBrl: 10500,
  amountsAdjusted: true,
  categoryId: "cat",
  currency: "CLP",
  date: "2027-04-13",
  description: "Tour",
  estimated: true,
  fxRate: "0.055",
  mode: "AMOUNTS",
  ourShare: 5250,
  paidByTravelerId: "tr-2",
  parts: { shared: 1, total: 3 },
  payer: "TRAVELER:tr-2",
  people: [{ amount: null, part: 5250, travelerId: "tr-1", weight: null }],
  projected: true,
  state: "SHARED",
  target: { id: "ge-1", kind: "GUEST_EXPENSE" },
};

describe("TripSplitModel", () => {
  it("SHOULD map an item with the guest fields, the parts and the people", () => {
    expect(TripSplitModel.toItem(item)).toEqual(
      expect.objectContaining({
        amount: 190000,
        amountsAdjusted: true,
        currency: "CLP",
        fxRate: "0.055",
        paidByTravelerId: "tr-2",
        parts: { shared: 1, total: 3 },
        people: [
          { amount: null, part: 5250, travelerId: "tr-1", weight: null },
        ],
        projected: true,
        target: { id: "ge-1", kind: "GUEST_EXPENSE" },
      }),
    );
  });

  it("SHOULD leave the guest fields out of a finance item AND default the flags", () => {
    const mapped = TripSplitModel.toItem({
      amountBrl: 1,
      date: "2027-04-13",
      description: "x",
      payer: "HOUSEHOLD",
      people: [{ amount: 5, part: 1, travelerId: "a", weight: 0.5 }],
      state: "UNDECIDED",
      target: { id: "tx", kind: "TRANSACTION" },
    });

    expect(mapped).not.toHaveProperty("currency");
    expect(mapped).toMatchObject({
      amountsAdjusted: false,
      categoryId: null,
      estimated: false,
      mode: null,
      ourShare: 0,
      parts: null,
      projected: false,
    });
    expect(mapped.people[0]).toEqual({
      amount: 5,
      part: 1,
      travelerId: "a",
      weight: 0.5,
    });
  });

  it("SHOULD map a split that is not available AND one with balances", () => {
    expect(
      TripSplitModel.toSplit({ available: false, enabled: false }),
    ).toEqual({
      available: false,
      counts: undefined,
      defaultRule: undefined,
      enabled: false,
      groups: [],
      missingRate: [],
      people: [],
      totals: undefined,
    });

    const split = TripSplitModel.toSplit({
      available: true,
      counts: { guestExpenses: 1, ours: 0, shared: 2, undecided: 3 },
      defaultRule: "EQUAL_ALL",
      enabled: true,
      groups: [
        {
          key: "HOUSEHOLD",
          name: null,
          net: 100,
          paid: 300,
          share: 200,
          travelerIds: ["a"],
        },
      ],
      missingRate: ["EUR|2027-04-13"],
      people: [{ paid: 1, share: 2, travelerId: "a" }],
      totals: {
        divided: 1,
        estimatedCount: 2,
        householdCost: 3,
        paidByOthers: 4,
        projectedShared: 5,
      },
    });

    expect(split.groups[0]).toEqual({
      key: "HOUSEHOLD",
      name: null,
      net: 100,
      paid: 300,
      paidOut: 0,
      received: 0,
      settled: false,
      share: 200,
      splitNet: 100,
      travelerIds: ["a"],
    });
    expect(split.totals?.householdCost).toBe(3);
    expect(split.people).toEqual([{ paid: 1, share: 2, travelerId: "a" }]);
    expect(split.missingRate).toEqual(["EUR|2027-04-13"]);
  });

  it("SHOULD map the pages, the results AND the conflicts", () => {
    expect(
      TripSplitModel.toItems({ items: [item], nextCursor: "c" }),
    ).toMatchObject({
      nextCursor: "c",
    });
    expect(TripSplitModel.toItems({}).items).toEqual([]);
    expect(TripSplitModel.toBulk({ changed: 4 })).toEqual({ changed: 4 });
    expect(TripSplitModel.toBulk({})).toEqual({ changed: 0 });
    expect(TripSplitModel.toShare({ item, shareId: "s" }).shareId).toBe("s");
    expect(TripSplitModel.toGuest({ expenseId: "g", item }).expenseId).toBe(
      "g",
    );
    expect(
      TripSplitModel.toConflicts({
        travelers: [{ id: "a", name: "Ana", paidCount: 1, shareCount: 2 }],
      }),
    ).toEqual([
      { id: "a", name: "Ana", paidCount: 1, settlementCount: 0, shareCount: 2 },
    ]);
    expect(
      TripSplitModel.toConflicts({
        travelers: [{ id: "b", settlementCount: 2 }],
      })[0].settlementCount,
    ).toBe(2);
    expect(TripSplitModel.toConflicts({})).toEqual([]);
  });

  it("SHOULD default the optional fields of conflicts AND groups", () => {
    expect(TripSplitModel.toConflicts({})).toEqual([]);
    expect(TripSplitModel.toConflicts({ travelers: [{ id: "t" }] })).toEqual([
      { id: "t", name: "", paidCount: 0, settlementCount: 0, shareCount: 0 },
    ]);
    expect(
      TripSplitModel.toGroup({ key: "HOUSEHOLD", net: 0, paid: 0, share: 0 }),
    ).toEqual({
      key: "HOUSEHOLD",
      name: null,
      net: 0,
      paid: 0,
      paidOut: 0,
      received: 0,
      settled: false,
      share: 0,
      splitNet: 0,
      travelerIds: [],
    });
  });
});
