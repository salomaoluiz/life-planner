import TripHomeModel from "./TripHomeModel";

const trip = {
  canWrite: true,
  color: "#0E7490",
  currency: "EUR",
  destinations: [{ countryCode: "PT", id: "d1", name: "Lisbon" }],
  endDate: "2027-04-21",
  icon: "airplane",
  id: "t1",
  name: "Portugal",
  startDate: "2027-04-12",
  status: "IN_PROGRESS",
};

describe("TripHomeModel", () => {
  it("SHOULD map an empty section", () => {
    expect(TripHomeModel.toHome({ cards: [], placement: null })).toEqual({
      cards: [],
      moreCount: 0,
      placement: null,
    });
  });

  it("SHOULD map a DURING card with the day, the itinerary and the lookups", () => {
    const home = TripHomeModel.toHome({
      cards: [
        {
          during: {
            cityDestinationId: "d1",
            day: { available: false, reason: "BEFORE_START" },
            dayNumber: 3,
            itinerary: {
              items: [{ id: "i1", kind: "PLACE", startTime: "09:00" }],
              moreCount: 2,
              nextBooking: {
                bookingId: "b1",
                date: "2027-04-15",
                event: "CHECK_IN",
                time: "14:00",
              },
              tomorrowFirst: { name: "Museum", startTime: "09:00" },
            },
            lookups: {
              bookings: [
                {
                  id: "b1",
                  kind: "LODGING",
                  status: "CONFIRMED",
                  title: "Hotel",
                },
              ],
              places: [{ id: "p1", name: "Tower", priority: "MUST" }],
            },
            totalDays: 10,
          },
          moment: "DURING",
          trip,
        },
      ],
      moreCount: 1,
      placement: "TOP",
    });
    const card = home.cards[0];

    expect(home.moreCount).toBe(1);
    expect(home.placement).toBe("TOP");
    expect(card.trip).toMatchObject({ currency: "EUR", status: "IN_PROGRESS" });
    expect(card.during).toMatchObject({
      cityDestinationId: "d1",
      dayNumber: 3,
      itinerary: {
        moreCount: 2,
        nextBooking: { bookingId: "b1", time: "14:00" },
        tomorrowFirst: { name: "Museum", startTime: "09:00" },
      },
      totalDays: 10,
    });
    expect(card.during?.itinerary.items).toHaveLength(1);
    expect(card.during?.bookings[0].title).toBe("Hotel");
    expect(card.during?.places[0].name).toBe("Tower");
  });

  it("SHOULD leave out the optional itinerary parts of a DURING card", () => {
    const card = TripHomeModel.toCard({
      during: {
        cityDestinationId: "d1",
        day: { available: false, reason: "BEFORE_START" },
        dayNumber: 1,
        itinerary: { items: [], moreCount: 0 },
        totalDays: 3,
      },
      moment: "DURING",
      trip: { ...trip, currency: undefined },
    });

    expect(card.during?.itinerary.nextBooking).toBeUndefined();
    expect(card.during?.itinerary.tomorrowFirst).toBeUndefined();
    expect(card.trip.currency).toBeUndefined();
  });

  it("SHOULD map the BEFORE lines it knows AND drop the kinds it does not", () => {
    const card = TripHomeModel.toCard({
      before: {
        daysToStart: 46,
        lines: [
          { kind: "BOOKINGS", leftToPay: 124000, toBook: 2 },
          { kind: "BUDGET", total: 1800000, usedBp: 3500 },
          { kind: "BUDGET", total: null },
          { kind: "ITINERARY", plannedDays: 5, totalDays: 11 },
          { count: 12, kind: "PLACES", mustCount: 4 },
          {
            cities: 2,
            destinationId: "d1",
            kind: "WEATHER",
            max: 18,
            min: 15,
            rainDays: 2,
          },
          { kind: "FUTURE_KIND" },
          {
            done: 5,
            kind: "CHECKLIST",
            late: 2,
            nextDue: "2027-04-20",
            total: 12,
          },
          { kind: "CHECKLIST" },
          {
            kind: "SAVINGS",
            percentBp: 4133,
            perMonth: 80000,
            state: "BEHIND",
          },
          { kind: "SAVINGS", percentBp: 100, perMonth: 5000, state: "X" },
          {
            currency: "USD",
            kind: "CURRENCY",
            left: 60000,
            todayRate: "5.710000",
          },
        ],
        started: false,
      },
      moment: "BEFORE",
      trip,
    });

    expect(card.before?.daysToStart).toBe(46);
    expect(card.before?.lines).toEqual([
      { kind: "BOOKINGS", leftToPay: 124000, toBook: 2 },
      { kind: "BUDGET", total: 1800000, usedBp: 3500 },
      { kind: "BUDGET", total: null },
      { kind: "ITINERARY", plannedDays: 5, totalDays: 11 },
      { count: 12, kind: "PLACES", mustCount: 4 },
      {
        cities: 2,
        destinationId: "d1",
        kind: "WEATHER",
        max: 18,
        min: 15,
        rainDays: 2,
      },
      { done: 5, kind: "CHECKLIST", late: 2, nextDue: "2027-04-20", total: 12 },
      { done: 0, kind: "CHECKLIST", late: 0, nextDue: undefined, total: 0 },
      { kind: "SAVINGS", percentBp: 4133, perMonth: 80000, state: "BEHIND" },
      { kind: "SAVINGS", percentBp: 100, perMonth: 5000, state: "ON_TRACK" },
      { currency: "USD", kind: "CURRENCY", left: 60000, todayRate: "5.710000" },
    ]);
  });

  it("SHOULD map the AFTER numbers with and without a budget", () => {
    const after = {
      approxMissing: 0,
      bookingsLeftToPay: 38000,
      daysSinceEnd: 2,
      estimatedCount: 3,
      totalApproxBrl: 642000,
    };

    expect(
      TripHomeModel.toCard({
        after: { ...after, budget: { total: 700000, usedBp: 9171 } },
        moment: "AFTER",
        trip,
      }).after,
    ).toEqual({ ...after, budget: { total: 700000, usedBp: 9171 }, lines: [] });
    expect(
      TripHomeModel.toCard({
        after: { ...after, budget: null },
        moment: "AFTER",
        trip,
      }).after?.budget,
    ).toBeNull();
  });

  it("SHOULD map the settlement line of an AFTER card AND ignore unknown kinds (spec 160 FR 24)", () => {
    const after = TripHomeModel.toAfter({
      lines: [
        {
          amount: 89000,
          debtor: "TRAVELER:t5",
          debtorName: "Bia",
          householdOwes: false,
          kind: "SETTLEMENT",
          moreCount: 1,
        },
        { kind: "SOMETHING_NEW" },
      ],
    });

    expect(after.lines).toEqual([
      {
        amount: 89000,
        debtor: "TRAVELER:t5",
        debtorName: "Bia",
        householdOwes: false,
        kind: "SETTLEMENT",
        moreCount: 1,
      },
    ]);
    expect(
      TripHomeModel.toAfter({
        lines: [{ amount: 1, debtor: "g", kind: "SETTLEMENT" }],
      }).lines[0],
    ).toMatchObject({ debtorName: "", householdOwes: false, moreCount: 0 });
  });

  it("SHOULD default missing numbers to zero", () => {
    expect(TripHomeModel.toAfter({}).totalApproxBrl).toBe(0);
    expect(TripHomeModel.toBefore({}).lines).toEqual([]);
    expect(TripHomeModel.toLine({ kind: "BOOKINGS" })).toEqual([
      { kind: "BOOKINGS", leftToPay: 0, toBook: 0 },
    ]);
  });
});
