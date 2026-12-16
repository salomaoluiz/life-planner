import TripDayModel from "./TripDayModel";

describe("TripDayModel wallets (spec 162)", () => {
  it("SHOULD map the wallets of the day, none by default", () => {
    const base = {
      available: true,
      date: "2027-04-14",
      dayNumber: 3,
      daysLeft: 13,
      readOnly: false,
      state: "OK",
      totalDays: 15,
    };

    expect(
      (
        TripDayModel.toTripDay({
          ...base,
          wallets: [
            {
              accountId: "w1",
              approxBrl: 281000,
              balance: 50000,
              name: "Dólares",
            },
          ],
        }) as { wallets: unknown[] }
      ).wallets,
    ).toEqual([
      { accountId: "w1", approxBrl: 281000, balance: 50000, name: "Dólares" },
    ]);
    expect(
      (TripDayModel.toTripDay(base) as { wallets: unknown[] }).wallets,
    ).toEqual([]);
  });
});

describe("TripDayModel", () => {
  it("SHOULD map an unavailable day to its reason only", () => {
    expect(
      TripDayModel.toTripDay({ available: false, reason: "BEFORE_START" }),
    ).toEqual({ available: false, reason: "BEFORE_START" });
  });

  it("SHOULD map the allowance, the strip, the rows AND the lookups", () => {
    const day = TripDayModel.toTripDay({
      allowance: {
        amount: 62538,
        destination: {
          amount: 5226,
          currency: "EUR",
          rate: "6.1234",
          rateDate: "2027-04-14",
        },
        leftToday: 31998,
        spentToday: 30540,
        usedBp: 4883,
      },
      approxMissing: 1,
      available: true,
      date: "2027-04-14",
      dayNumber: 3,
      days: [{ date: "2027-04-12", spent: 98000 }],
      daysLeft: 13,
      exhaustedBy: null,
      fallback: null,
      lookups: {
        categories: [{ color: "#111", icon: "x", id: "c1", name: "Food" }],
        travelers: [],
      },
      outsideDaily: { categoryIds: ["c2"], spentToday: 40000 },
      readOnly: false,
      state: "OK",
      today: {
        count: 1,
        rows: [
          {
            canOpen: true,
            canRemove: true,
            categoryId: "c1",
            currency: "BRL",
            date: "2027-04-14",
            description: "Lunch",
            groupId: "g1",
            groupType: "SINGLE",
            id: "r1",
            kind: "EXPENSE",
            value: 5000,
          },
        ],
      },
      totalDays: 15,
    });

    expect(day).toMatchObject({
      allowance: { amount: 62538, destination: { currency: "EUR" } },
      approxMissing: 1,
      available: true,
      categories: [{ id: "c1", name: "Food" }],
      dayNumber: 3,
      days: [{ date: "2027-04-12", spent: 98000 }],
      exhaustedBy: null,
      fallback: null,
      outsideDaily: { categoryIds: ["c2"], spentToday: 40000 },
      state: "OK",
      today: { count: 1, rows: [{ description: "Lunch", value: 5000 }] },
    });
  });

  it("SHOULD map the fallback AND an exhausted budget, with summary leaving the lists out", () => {
    const day = TripDayModel.toTripDay({
      allowance: null,
      available: true,
      date: "2027-04-14",
      dayNumber: 3,
      daysLeft: 13,
      exhaustedBy: 1200,
      fallback: { averagePerDay: 60000, spentToday: 30000 },
      readOnly: true,
      state: "EXHAUSTED",
      totalDays: 15,
    });

    expect(day).toMatchObject({
      allowance: null,
      categories: [],
      days: [],
      exhaustedBy: 1200,
      fallback: { averagePerDay: 60000, spentToday: 30000 },
      outsideDaily: { categoryIds: [], spentToday: 0 },
      readOnly: true,
      today: { count: 0, rows: [] },
    });
  });
});
