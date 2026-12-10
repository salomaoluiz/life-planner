import TripCalendarModel from "./TripCalendarModel";

const feed = {
  createdAt: "2026-12-02T10:00:00Z",
  id: "f-1",
  includeItinerary: false,
  includeTrip: true,
  lastFetchedAt: "2026-12-07T14:10:00Z",
  locale: "en-US",
  path: "/api/v1/travel/calendar/f-1.sig.ics",
  rotatedAt: null,
};

describe("TripCalendarModel", () => {
  it("SHOULD map a feed with its nullable dates", () => {
    expect(TripCalendarModel.toFeed(feed)).toEqual(feed);
  });

  it("SHOULD default the language to pt-BR AND the options to on", () => {
    expect(
      TripCalendarModel.toFeed({
        ...feed,
        includeItinerary: undefined,
        locale: "fr",
      }),
    ).toMatchObject({ includeItinerary: true, locale: "pt-BR" });
  });

  it("SHOULD map the state without a link", () => {
    expect(TripCalendarModel.toState({ eventCount: 4, feed: null })).toEqual({
      eventCount: 4,
      feed: null,
      subscribeTargets: { google: false },
    });
  });

  it("SHOULD map the state with a link AND the Google target", () => {
    expect(
      TripCalendarModel.toState({
        eventCount: 38,
        feed,
        subscribeTargets: { google: true },
      }),
    ).toMatchObject({
      eventCount: 38,
      feed: { id: "f-1" },
      subscribeTargets: { google: true },
    });
  });
});
