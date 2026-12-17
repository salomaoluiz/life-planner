import OwnerDTO from "@application/dto/user/OwnerDTO";
import {
  Trip,
  TripStatus,
  TripTravelerKind,
} from "@domain/entities/travel/TripEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";

import TripUIModel from "./TripUIModel";

const owners = [
  new OwnerDTO({ id: "u-1", name: "Me", type: OwnerType.USER }),
  new OwnerDTO({ id: "f-1", name: "Family Neto", type: OwnerType.FAMILY }),
];
const context = { languageTag: "en-US", owners, today: "2026-12-04" };
const trip: Trip = {
  closingAvailable: false,
  color: "#4F5BD5",
  currency: "EUR",
  destinations: [
    { countryCode: "PT", name: "Lisbon" },
    { countryCode: "PT", name: "Porto" },
  ],
  endDate: "2027-04-26",
  estimate: null,
  icon: "airplane",
  id: "t-1",
  name: "Portugal",
  notes: null,
  owner: { id: "f-1", type: OwnerType.FAMILY },
  readOnly: false,
  startDate: "2027-04-12",
  status: TripStatus.PLANNING,
  travelers: [
    { formerMember: false, id: "a", kind: TripTravelerKind.GUEST, name: "Ana" },
  ],
  travelMode: { available: false, enabled: false },
};

it("SHOULD describe the trip for a card", () => {
  const model = new TripUIModel(trip, context);

  expect(model.destinationsLine).toBe("Lisbon · Porto · Portugal");
  expect(model.dateLine).toBe("Apr 12 – Apr 26, 2027");
  expect(model.countdown).toEqual({ count: 129, kind: "toGo" });
  expect(model.durationDays).toBe(15);
  expect(model.ownerName).toBe("Family Neto");
  expect(model.statusKey).toBe("travel.status.PLANNING");
  expect([
    model.id,
    model.name,
    model.color,
    model.icon,
    model.currency,
  ]).toEqual(["t-1", "Portugal", "#4F5BD5", "airplane", "EUR"]);
  expect([
    model.isFamily,
    model.isCancelled,
    model.readOnly,
    model.travelerCount,
  ]).toEqual([true, false, false, 1]);
  expect(model.status).toBe(TripStatus.PLANNING);
  expect(model.placeCount).toBe(0);
});

it("SHOULD show the Started? or Finished? badge only for a writable trip with a suggestion", () => {
  expect(new TripUIModel(trip, context).badgeKey).toBeUndefined();
  expect(
    new TripUIModel(
      { ...trip, suggestedStatus: TripStatus.IN_PROGRESS },
      context,
    ).badgeKey,
  ).toBe("travel.badge.started");
  expect(
    new TripUIModel({ ...trip, suggestedStatus: TripStatus.DONE }, context)
      .badgeKey,
  ).toBe("travel.badge.finished");
  expect(
    new TripUIModel(
      { ...trip, readOnly: true, suggestedStatus: TripStatus.DONE },
      context,
    ).badgeKey,
  ).toBeUndefined();
});

it("SHOULD cope with a trip without destinations, an unknown owner AND a cancelled trip", () => {
  const model = new TripUIModel(
    {
      ...trip,
      destinations: [],
      owner: { id: "x", type: OwnerType.USER },
      status: TripStatus.CANCELLED,
    },
    context,
  );

  expect(model.destinationsLine).toBe("");
  expect(model.ownerName).toBe("");
  expect(model.isCancelled).toBe(true);
  expect(model.countdown).toBeNull();
});

it("SHOULD describe an idea with its when, duration, destinations AND estimate (spec 164 FR 12)", () => {
  const model = new TripUIModel(
    {
      ...trip,
      destinations: [
        { countryCode: "JP", name: "Tokyo" },
        { countryCode: "JP", name: "Kyoto" },
      ],
      endDate: undefined,
      estimate: {
        amount: 900000,
        mode: "PER_PERSON" as never,
        perDay: 270000,
        perPerson: 900000,
        total: 2700000,
      },
      idea: {
        durationDays: 10,
        placeCount: 12,
        whenMonth: 4,
        whenYear: 2028,
      },
      startDate: undefined,
      status: TripStatus.IDEA,
    },
    context,
  );

  expect(model.isIdea).toBe(true);
  expect(model.dateLine).toBe("");
  expect(model.countdown).toBeNull();
  expect(model.durationDays).toBe(10);
  expect(model.placeCount).toBe(12);
  expect(model.ideaDestinationsLine).toBe("Tokyo → Kyoto, Japan");
  expect(model.ideaWhen).toEqual({
    noForecast: false,
    passed: false,
    text: "Apr/2028",
  });
  expect(model.ideaEstimate).toEqual({
    isPerPerson: true,
    perDayText: "R$ 2,700",
    perPersonText: "R$ 9,000",
    totalText: "R$ 27,000",
  });
  expect(model.statusKey).toBe("travel.status.IDEA");
});

it("SHOULD describe an idea without a when or estimate (spec 164)", () => {
  const model = new TripUIModel(
    {
      ...trip,
      destinations: [{ countryCode: "PT", name: "Lisbon" }],
      endDate: undefined,
      estimate: null,
      idea: {
        durationDays: null,
        placeCount: 0,
        whenMonth: null,
        whenYear: null,
      },
      startDate: undefined,
      status: TripStatus.IDEA,
    },
    context,
  );

  expect(model.ideaWhen.noForecast).toBe(true);
  expect(model.ideaEstimate).toBeNull();
  expect(model.durationDays).toBe(0);
  expect(model.ideaDestinationsLine).toBe("Lisbon, Portugal");
  expect(model.placeCount).toBe(0);
});
