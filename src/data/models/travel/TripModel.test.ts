import {
  TripStatus,
  TripTravelerKind,
} from "@domain/entities/travel/TripEntities";

import TripModel from "./TripModel";

const api = {
  color: "#4F5BD5",
  currency: "EUR",
  destinations: [
    {
      countryCode: "PT",
      geoLabel: "Lisboa, Lisboa, Portugal",
      geoStatus: "RESOLVED",
      name: "Lisbon",
    },
  ],
  endDate: "2027-04-26",
  icon: "airplane",
  id: "t-1",
  name: "Portugal",
  owner: { id: "u-1", type: "USER" },
  readOnly: false,
  startDate: "2027-04-12",
  status: "PLANNING",
  suggestedStatus: "IN_PROGRESS",
  travelers: [
    { id: "a", kind: "MEMBER", name: "Ana", userId: "u-1" },
    { formerMember: true, id: "b", kind: "GUEST", name: "Old" },
  ],
  travelMode: { available: true, enabled: false },
};

it("SHOULD map a trip with its optional fields", () => {
  expect(TripModel.toTrip(api)).toEqual({
    ...api,
    closedAt: undefined,
    closingAvailable: false,
    estimate: null,
    linkedCount: undefined,
    notes: null,
    suggestedStatus: TripStatus.IN_PROGRESS,
    travelers: [
      {
        formerMember: false,
        id: "a",
        kind: TripTravelerKind.MEMBER,
        name: "Ana",
        userId: "u-1",
      },
      {
        formerMember: true,
        id: "b",
        kind: TripTravelerKind.GUEST,
        name: "Old",
        userId: undefined,
      },
    ],
  });
});

it("SHOULD leave the currency and the suggestion undefined WHEN the API omits them", () => {
  const trip = TripModel.toTrip({
    ...api,
    currency: undefined,
    readOnly: undefined,
    suggestedStatus: undefined,
  });

  expect(trip.currency).toBeUndefined();
  expect(trip.suggestedStatus).toBeUndefined();
  expect(trip.readOnly).toBe(false);
});

it("SHOULD map a page with the counts AND the cursor, defaulting what is missing", () => {
  const page = TripModel.toPage({
    counts: { cancelled: 1, inProgress: 2, past: 3, upcoming: 4 },
    items: [api],
    nextCursor: "c",
  });

  expect(page.counts).toEqual({
    cancelled: 1,
    ideas: 0,
    inProgress: 2,
    past: 3,
    upcoming: 4,
  });
  expect(page.items).toHaveLength(1);
  expect(page.nextCursor).toBe("c");
  expect(TripModel.toPage({})).toEqual({
    counts: { cancelled: 0, ideas: 0, inProgress: 0, past: 0, upcoming: 0 },
    items: [],
    nextCursor: null,
  });
});

it("SHOULD carry the number of linked rows of the detail (spec 144)", () => {
  expect(TripModel.toTrip({ ...api, linkedCount: 9 }).linkedCount).toBe(9);
  expect(TripModel.toTrip(api).linkedCount).toBeUndefined();
});

it("SHOULD read the travel mode of the caller, off WHEN the API omits it (spec 145)", () => {
  expect(TripModel.toTrip(api).travelMode).toEqual({
    available: true,
    enabled: false,
  });
  expect(
    TripModel.toTrip({ ...api, travelMode: undefined }).travelMode,
  ).toEqual({ available: false, enabled: false });
});

it("SHOULD map the active travel mode trips with the default one (spec 145)", () => {
  expect(
    TripModel.toTravelMode({
      defaultTripId: "t-1",
      trips: [
        {
          color: "#4F5BD5",
          currency: "EUR",
          endDate: "2027-04-26",
          icon: "airplane",
          id: "t-1",
          name: "Portugal",
          startDate: "2027-04-12",
        },
        {
          color: "#111111",
          endDate: "2027-05-01",
          icon: "car",
          id: "t-2",
          name: "Serra",
          startDate: "2027-04-28",
        },
      ],
    }),
  ).toEqual({
    defaultTripId: "t-1",
    trips: [
      expect.objectContaining({ currency: "EUR", id: "t-1" }),
      expect.objectContaining({ currency: null, id: "t-2" }),
    ],
    walletAccountIds: [],
  });
  expect(TripModel.toTravelMode({})).toEqual({
    defaultTripId: null,
    trips: [],
    walletAccountIds: [],
  });
});

describe("spec 164 trip ideas", () => {
  const estimate = {
    amount: 900000,
    mode: "PER_PERSON",
    perDay: 270000,
    perPerson: 900000,
    total: 2700000,
  };

  it("SHOULD map an idea with null dates, the estimate, the note AND the idea block", () => {
    const trip = TripModel.toTrip({
      ...api,
      endDate: null,
      estimate,
      idea: {
        durationDays: 10,
        estimate,
        placeCount: 12,
        whenMonth: 4,
        whenYear: 2028,
      },
      notes: "See the cherry blossoms",
      startDate: null,
      status: "IDEA",
      suggestedStatus: undefined,
    });

    expect(trip.status).toBe(TripStatus.IDEA);
    expect(trip.startDate).toBeUndefined();
    expect(trip.endDate).toBeUndefined();
    expect(trip.estimate).toEqual(estimate);
    expect(trip.notes).toBe("See the cherry blossoms");
    expect(trip.idea).toEqual({
      durationDays: 10,
      placeCount: 12,
      whenMonth: 4,
      whenYear: 2028,
    });
  });

  it("SHOULD read the estimate of the idea block when the top-level one is missing", () => {
    const trip = TripModel.toTrip({
      ...api,
      endDate: null,
      estimate: undefined,
      idea: {
        durationDays: null,
        estimate,
        placeCount: 0,
        whenMonth: null,
        whenYear: 2030,
      },
      startDate: null,
      status: "IDEA",
    });

    expect(trip.estimate).toEqual(estimate);
    expect(trip.idea?.whenMonth).toBeNull();
  });

  it("SHOULD default the counts ideas AND map the blockers of a back-to-idea refusal", () => {
    expect(
      TripModel.toCounts({ cancelled: 1, ideas: 4, inProgress: 2, past: 3 }),
    ).toEqual({
      cancelled: 1,
      ideas: 4,
      inProgress: 2,
      past: 3,
      upcoming: 0,
    });
    expect(
      TripModel.toBlockers({
        blockers: [
          { count: 3, kind: "EXPENSES" },
          { count: 1, kind: "BUDGET" },
        ],
      }),
    ).toEqual([
      { count: 3, kind: "EXPENSES" },
      { count: 1, kind: "BUDGET" },
    ]);
    expect(TripModel.toBlockers({})).toEqual([]);
    expect(TripModel.toBlockers({ blockers: [{ kind: "EXPENSES" }] })).toEqual([
      { count: 0, kind: "EXPENSES" },
    ]);
  });

  it("SHOULD normalize missing estimate, idea AND list fields", () => {
    expect(TripModel.toEstimate({ mode: "TOTAL" })).toEqual({
      amount: 0,
      mode: "TOTAL",
      perPerson: 0,
      total: 0,
    });
    expect(
      TripModel.toEstimate({ mode: "TOTAL", perDay: "x" }),
    ).not.toHaveProperty("perDay");
    expect(TripModel.toIdea({ whenYear: "2030" })).toEqual({
      durationDays: null,
      placeCount: 0,
      whenMonth: null,
      whenYear: null,
    });
    const bare = TripModel.toTrip({
      closable: false,
      closedAt: "2026-12-17",
      destinations: undefined,
      id: "t-2",
      name: "Bare",
      owner: { id: "u-1", type: "USER" },
      travelers: undefined,
    });

    expect(bare.closedAt).toBe("2026-12-17");
    expect(bare.destinations).toEqual([]);
    expect(bare.travelers).toEqual([]);
  });
});
