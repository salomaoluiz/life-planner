import { BookingEvent } from "@domain/entities/travel/TripBookingEntities";
import { TripStatus } from "@domain/entities/travel/TripEntities";

import {
  afterCard,
  beforeCard,
  duringCard,
  homeFixture,
  tripFixture,
} from "./mocks/travelHome.fixture";
import {
  TravelAfterCardUIModel,
  TravelBeforeCardUIModel,
  TravelDuringCardUIModel,
  TravelHomeSectionUIModel,
} from "./TravelHomeUIModel";

const context = { languageTag: "en-US", today: "2027-04-14" };

describe("TravelHomeSectionUIModel", () => {
  it("SHOULD build one UI model per card with the placement AND the see all count", () => {
    const model = new TravelHomeSectionUIModel(
      homeFixture([duringCard(), beforeCard()], { moreCount: 1 }),
      context,
    );

    expect(model.cards.map((card) => card.moment)).toEqual([
      "DURING",
      "BEFORE",
    ]);
    expect(model.placement).toBe("TOP");
    expect(model.hasMore).toBe(true);
    expect(model.seeAllCount).toBe(3);
    expect(model.isEmpty).toBe(false);
  });

  it("SHOULD be empty without cards AND ignore a card without its moment data", () => {
    const empty = new TravelHomeSectionUIModel(
      homeFixture([], { placement: null }),
      context,
    );
    const broken = new TravelHomeSectionUIModel(
      homeFixture([
        { ...duringCard(), during: undefined },
        { ...beforeCard(), before: undefined },
        { ...afterCard(), after: undefined },
      ]),
      context,
    );

    expect(empty.isEmpty).toBe(true);
    expect(empty.hasMore).toBe(false);
    expect(broken.isEmpty).toBe(true);
  });
});

describe("TravelBeforeCardUIModel", () => {
  it("SHOULD show the countdown, up to 2 destinations then +N AND the lines with their tones", () => {
    const card = beforeCard();
    const model = new TravelBeforeCardUIModel(card, card.before!, context);

    expect(model.head.destinations).toBe("Lisbon, Porto, +1");
    expect(model.head.statusKey).toBe("travel.status.PLANNING");
    expect(model.countdown).toEqual({
      key: "home.travel.daysToStart_other",
      params: { count: 46 },
    });
    expect(model.lines.map((line) => [line.kind, line.tone])).toEqual([
      ["BOOKINGS", "warning"],
      ["BUDGET", "neutral"],
      ["ITINERARY", "neutral"],
      ["PLACES", "neutral"],
    ]);
    expect(model.lines[0].texts).toEqual([
      { key: "home.travel.line.toBook_other", params: { count: 2 } },
      { key: "home.travel.line.leftToPay", params: { amount: "R$1,240.00" } },
    ]);
    expect(model.lines[1].texts[0].params).toEqual({
      percent: 35,
      total: "R$18,000.00",
    });
  });

  it("SHOULD build the weather line: range, rain days AND several cities (spec 158)", () => {
    const card = beforeCard();
    function line(over: object) {
      return new TravelBeforeCardUIModel(
        card,
        {
          daysToStart: 9,
          lines: [
            {
              cities: 1,
              destinationId: "d1",
              kind: "WEATHER",
              max: 18,
              min: 15,
              rainDays: 2,
              ...over,
            },
          ],
          started: false,
        },
        context,
      ).lines[0];
    }

    expect(line({})).toEqual({
      kind: "WEATHER",
      texts: [
        {
          key: "home.travel.line.weather",
          params: { cities: 1, max: 18, min: 15 },
        },
        { key: "home.travel.line.weatherRain_other", params: { count: 2 } },
      ],
      tone: "neutral",
    });
    expect(line({ cities: 2, rainDays: 0 }).texts).toEqual([
      {
        key: "home.travel.line.weatherCities",
        params: { cities: 2, max: 18, min: 15 },
      },
    ]);
    expect(line({ rainDays: 1 }).texts[1].key).toBe(
      "home.travel.line.weatherRain_one",
    );
  });

  it("SHOULD build the savings line: the amount this month and the percent, a behind goal in the warning tone (spec 161)", () => {
    function model(state: "BEHIND" | "ON_TRACK") {
      return new TravelBeforeCardUIModel(
        beforeCard(),
        {
          daysToStart: 46,
          lines: [{ kind: "SAVINGS", percentBp: 4133, perMonth: 80000, state }],
          started: false,
        },
        context,
      ).lines[0];
    }

    expect(model("ON_TRACK")).toMatchObject({
      kind: "SAVINGS",
      texts: [
        {
          key: "home.travel.line.savings",
          params: { percent: 41 },
        },
      ],
      tone: "accent",
    });
    expect(model("BEHIND")).toMatchObject({
      texts: [{ key: "home.travel.line.savingsBehind" }],
      tone: "warning",
    });
  });

  it("SHOULD build the buy-currency line with the amount left and today's rate (spec 162)", () => {
    const [line] = new TravelBeforeCardUIModel(
      beforeCard(),
      {
        daysToStart: 46,
        lines: [
          {
            currency: "USD",
            kind: "CURRENCY",
            left: 60000,
            todayRate: "5.710000",
          },
        ],
        started: false,
      },
      context,
    ).lines;

    expect(line).toMatchObject({
      kind: "CURRENCY",
      texts: [{ key: "home.travel.line.currency" }],
      tone: "neutral",
    });
    expect(line.texts[0].params).toMatchObject({
      amount: expect.stringMatching(/600/),
      rate: expect.stringMatching(/5[.,]71/),
    });
  });

  it("SHOULD build the checklist line: create, late in red, next date AND progress only", () => {
    const card = beforeCard();
    function model(lines: unknown[]) {
      return new TravelBeforeCardUIModel(
        card,
        { daysToStart: 46, lines: lines as never, started: false },
        context,
      ).lines[0];
    }

    expect(model([{ done: 0, kind: "CHECKLIST", late: 0, total: 0 }])).toEqual({
      kind: "CHECKLIST",
      texts: [
        { key: "home.travel.line.checklistTitle" },
        { key: "home.travel.line.checklistCreate" },
      ],
      tone: "accent",
    });
    expect(
      model([{ done: 5, kind: "CHECKLIST", late: 2, total: 12 }]),
    ).toMatchObject({
      texts: [
        { key: "home.travel.line.checklistTitle" },
        {
          key: "home.travel.line.checklistProgress",
          params: { done: 5, total: 12 },
        },
        { key: "home.travel.line.checklistLate", params: { count: 2 } },
      ],
      tone: "error",
    });
    expect(
      model([
        {
          done: 5,
          kind: "CHECKLIST",
          late: 0,
          nextDue: "2027-04-20",
          total: 12,
        },
      ]),
    ).toMatchObject({
      texts: [
        { key: "home.travel.line.checklistTitle" },
        { key: "home.travel.line.checklistProgress" },
        { key: "home.travel.line.checklistNext", params: { date: "Apr 20" } },
      ],
      tone: "neutral",
    });
    expect(
      model([{ done: 5, kind: "CHECKLIST", late: 0, total: 12 }]).texts,
    ).toHaveLength(2);
  });

  it("SHOULD say Tomorrow, ask for the budget in the accent color AND carry the started flag", () => {
    const card = beforeCard();
    const model = new TravelBeforeCardUIModel(
      card,
      {
        daysToStart: 1,
        lines: [
          { kind: "BOOKINGS", leftToPay: 0, toBook: 1 },
          { kind: "BUDGET", total: null },
        ],
        started: true,
      },
      context,
    );

    expect(model.countdown).toEqual({ key: "home.travel.tomorrow" });
    expect(model.started).toBe(true);
    expect(model.lines[0].texts).toHaveLength(1);
    expect(model.lines[1]).toMatchObject({ tone: "accent" });
    expect(model.summary).toBe(model.countdown);
  });
});

describe("TravelDuringCardUIModel", () => {
  it("SHOULD map the allowance, the destination amount, the tone AND the itinerary of today", () => {
    const card = duringCard();
    const model = new TravelDuringCardUIModel(card, card.during!, context);

    expect(model.dayLine).toEqual({
      key: "home.travel.dayLine",
      params: { city: "Porto", day: 3, total: 10 },
    });
    expect(model.tone).toBe("accent");
    expect(model.allowance).toMatchObject({
      leftText: "R$319.98",
      over: false,
      spentText: "R$305.40",
      usedPct: 48.83,
    });
    expect(model.allowance?.destinationText).toContain("52.26");
    expect(model.itinerary?.items).toEqual([
      { code: "ABC123", id: "i1", name: "Hotel Alfama", time: "14:00" },
      { code: undefined, id: "i2", name: "Belem Tower", time: "16:00" },
      { code: undefined, id: "i3", name: "Walk", time: "" },
    ]);
    expect(model.itinerary?.moreCount).toBe(2);
    expect(model.itinerary?.nextBooking?.key).toBe("home.travel.nextBooking");
    expect(model.itinerary?.tomorrow).toEqual({
      name: "Museum",
      time: "09:00",
    });
    expect(model.summary).toBe(model.dayLine);
  });

  it("SHOULD show the excess in the error tone WHEN the day is over", () => {
    const card = duringCard();
    const during = {
      ...card.during!,
      day: {
        ...card.during!.day,
        allowance: {
          amount: 1000,
          leftToday: -500,
          spentToday: 1500,
          usedBp: 15000,
        },
        state: "OVER",
      },
    } as never;
    const model = new TravelDuringCardUIModel(card, during, context);

    expect(model.tone).toBe("error");
    expect(model.allowance).toMatchObject({ over: true, usedPct: 100 });
    expect(model.allowance?.leftText).toBe("R$5.00");
    expect(model.allowance?.destinationText).toBeUndefined();
  });

  it("SHOULD flag EXHAUSTED without an allowance AND use the fallback numbers WHEN there is no daily amount", () => {
    const card = duringCard();
    const base = card.during!;
    const exhausted = new TravelDuringCardUIModel(
      card,
      {
        ...base,
        day: { ...base.day, allowance: null, state: "EXHAUSTED" },
      } as never,
      context,
    );
    const noDaily = new TravelDuringCardUIModel(
      card,
      {
        ...base,
        day: {
          ...base.day,
          allowance: null,
          fallback: { averagePerDay: 10000, spentToday: 2500 },
          state: "NO_DAILY",
        },
      } as never,
      context,
    );
    const noAverage = new TravelDuringCardUIModel(
      card,
      {
        ...base,
        day: {
          ...base.day,
          allowance: null,
          fallback: { spentToday: 2500 },
          state: "NO_DAILY",
        },
      } as never,
      context,
    );

    expect(exhausted.isExhausted).toBe(true);
    expect(exhausted.allowance).toBeUndefined();
    expect(noDaily.fallback).toEqual({
      averageText: "R$100.00",
      spentText: "R$25.00",
    });
    expect(noAverage.fallback?.averageText).toBeUndefined();
  });

  it("SHOULD hide the itinerary WHEN there is nothing today, nothing tomorrow and no booking AND keep the tomorrow line otherwise", () => {
    const card = duringCard();
    const base = card.during!;
    const empty = new TravelDuringCardUIModel(
      card,
      { ...base, itinerary: { items: [], moreCount: 0 } },
      context,
    );
    const tomorrowOnly = new TravelDuringCardUIModel(
      card,
      {
        ...base,
        itinerary: {
          items: [],
          moreCount: 0,
          tomorrowFirst: { name: "Museum" },
        },
      },
      context,
    );
    const unavailable = new TravelDuringCardUIModel(
      card,
      {
        ...base,
        day: { available: false, reason: "BEFORE_START" },
      },
      context,
    );

    expect(empty.itinerary).toBeNull();
    expect(tomorrowOnly.itinerary?.tomorrow).toEqual({
      name: "Museum",
      time: "",
    });
    expect(unavailable.allowance).toBeUndefined();
    expect(unavailable.fallback).toBeUndefined();
  });

  it("SHOULD describe a next booking whose booking is not in the lookups", () => {
    const card = duringCard();
    const model = new TravelDuringCardUIModel(
      card,
      {
        ...card.during!,
        bookings: [],
        itinerary: {
          items: [],
          moreCount: 0,
          nextBooking: {
            bookingId: "x",
            date: "2027-04-15",
            event: BookingEvent.START,
          },
        },
      },
      context,
    );

    expect(model.itinerary?.nextBooking?.params).toMatchObject({
      event: "START",
      title: "",
      when: "2027-04-15",
    });
  });
});

describe("TravelAfterCardUIModel", () => {
  it("SHOULD map the total, the budget bar, the lines AND the actions of an IN_PROGRESS trip", () => {
    const card = afterCard();
    const model = new TravelAfterCardUIModel(card, card.after!, context);

    expect(model.totalText).toBe("R$6,420.00");
    expect(model.backLine).toEqual({
      key: "home.travel.backDaysAgo_other",
      params: { count: 2 },
    });
    expect(model.budget).toMatchObject({
      percent: 92,
      tone: "warning",
      totalText: "R$7,000.00",
    });
    expect(model.estimatedCount).toBe(3);
    expect(model.leftToPayText).toBe("R$380.00");
    expect(model.canComplete).toBe(true);
    expect(model.canDismiss).toBe(true);
    expect(model.reportIsPrimary).toBe(false);
    expect(model.summary).toBe(model.backLine);
  });

  it("SHOULD make the report primary, drop Complete AND say Back today for a DONE trip without budget", () => {
    const card = afterCard({ trip: tripFixture({ status: TripStatus.DONE }) });
    const model = new TravelAfterCardUIModel(
      card,
      { ...card.after!, bookingsLeftToPay: 0, budget: null, daysSinceEnd: 0 },
      context,
    );

    expect(model.backLine).toEqual({ key: "home.travel.backToday" });
    expect(model.budget).toBeUndefined();
    expect(model.leftToPayText).toBeUndefined();
    expect(model.canComplete).toBe(false);
    expect(model.reportIsPrimary).toBe(true);
  });

  it("SHOULD turn the budget bar red over 100% AND offer no action on an archived family", () => {
    const card = afterCard({ trip: tripFixture({ canWrite: false }) });
    const model = new TravelAfterCardUIModel(
      card,
      { ...card.after!, budget: { total: 1000, usedBp: 12000 } },
      context,
    );

    expect(model.budget).toMatchObject({ tone: "error", usedPct: 100 });
    expect(model.canComplete).toBe(false);
    expect(model.canDismiss).toBe(false);
  });

  it("SHOULD keep the bar accent below 80%", () => {
    const card = afterCard();
    const model = new TravelAfterCardUIModel(
      card,
      { ...card.after!, budget: { total: 1000, usedBp: 5000 } },
      context,
    );

    expect(model.budget?.tone).toBe("accent");
  });
});

describe("TravelAfterCardUIModel settlement line (spec 160 FR 24)", () => {
  it('SHOULD build "left to settle" with the name, the amount AND how many more', () => {
    const card = afterCard();
    const model = new TravelAfterCardUIModel(
      card,
      {
        ...card.after!,
        lines: [
          {
            amount: 89000,
            debtor: "TRAVELER:t5",
            debtorName: "Bia",
            householdOwes: false,
            kind: "SETTLEMENT",
            moreCount: 1,
          },
        ],
      },
      context,
    );

    expect(model.settlement?.text.key).toBe("home.travel.settlement");
    expect(model.settlement?.text.params).toMatchObject({ name: "Bia" });
    expect(model.settlement?.more).toEqual({
      key: "home.travel.settlementMore",
      params: { count: 1 },
    });
  });

  it("SHOULD say we owe WHEN the household is the only debtor AND show nothing without the line", () => {
    const card = afterCard();
    const owing = new TravelAfterCardUIModel(
      card,
      {
        ...card.after!,
        lines: [
          {
            amount: 7000,
            debtor: "GROUP:g",
            debtorName: "Ana e Pedro",
            householdOwes: true,
            kind: "SETTLEMENT",
            moreCount: 0,
          },
        ],
      },
      context,
    );

    expect(owing.settlement?.text.key).toBe("home.travel.settlementOwe");
    expect(owing.settlement?.more).toBeUndefined();
    expect(
      new TravelAfterCardUIModel(card, card.after!, context).settlement,
    ).toBeUndefined();
  });
});

describe("TravelAfterCardUIModel closing line (spec 163 FR 21)", () => {
  it("SHOULD carry the pending count AND keep the settlement line after it", () => {
    const card = afterCard();
    const model = new TravelAfterCardUIModel(
      card,
      {
        ...card.after!,
        lines: [
          { kind: "CLOSING", pendingTotal: 3 },
          {
            amount: 89000,
            debtor: "TRAVELER:t5",
            debtorName: "Bia",
            householdOwes: false,
            kind: "SETTLEMENT",
            moreCount: 0,
          },
        ],
      },
      context,
    );

    expect(model.closing).toEqual({ pendingTotal: 3 });
    expect(model.settlement?.text.params).toMatchObject({ name: "Bia" });
    expect(
      new TravelAfterCardUIModel(card, { ...card.after!, lines: [] }, context)
        .closing,
    ).toBeUndefined();
  });
});
