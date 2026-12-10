import {
  BookingKind,
  BookingStatus,
} from "@domain/entities/travel/TripBookingEntities";
import { TripStatus } from "@domain/entities/travel/TripEntities";
import { ItineraryItemKind } from "@domain/entities/travel/TripItineraryEntities";

import {
  buildCalendarUrls,
  countCalendarEvents,
  formatAgo,
} from "./calendarModel";

const trip = {
  endDate: "2027-04-22",
  startDate: "2027-04-14",
  status: TripStatus.PLANNING,
};
const flight = {
  end: { date: "2027-04-14", time: "11:40" },
  kind: BookingKind.FLIGHT,
  status: BookingStatus.CONFIRMED,
};
const lodging = {
  end: { date: "2027-04-17", time: "11:00" },
  kind: BookingKind.LODGING,
  status: BookingStatus.CONFIRMED,
};

function input(over: Partial<Parameters<typeof countCalendarEvents>[0]> = {}) {
  return {
    bookings: [],
    days: [],
    includeItinerary: true,
    includeTrip: false,
    trip,
    ...over,
  };
}

describe("buildCalendarUrls", () => {
  it("SHOULD compose https, webcal and google from the API base AND the path", () => {
    const urls = buildCalendarUrls(
      "https://api.example.com/",
      "/api/v1/travel/calendar/f1.sig.ics",
    );

    expect(urls.https).toBe(
      "https://api.example.com/api/v1/travel/calendar/f1.sig.ics",
    );
    expect(urls.webcal).toBe(
      "webcal://api.example.com/api/v1/travel/calendar/f1.sig.ics",
    );
    expect(urls.google).toBe(
      `https://calendar.google.com/calendar/r?cid=${encodeURIComponent(urls.webcal)}`,
    );
  });

  it("SHOULD not repeat /api WHEN the base already ends with it", () => {
    expect(
      buildCalendarUrls("https://api.example.com/api", "/api/v1/x.ics").https,
    ).toBe("https://api.example.com/api/v1/x.ics");
  });

  it("SHOULD keep an http base as webcal", () => {
    expect(
      buildCalendarUrls("http://10.0.0.1:3000", "/api/v1/x.ics").webcal,
    ).toBe("webcal://10.0.0.1:3000/api/v1/x.ics");
  });
});

describe("countCalendarEvents (same cases as the backend TripCalendarEvents)", () => {
  it("SHOULD count one event for a flight AND two for a lodging", () => {
    expect(countCalendarEvents(input({ bookings: [flight, lodging] }))).toBe(3);
  });

  it("SHOULD count one for a lodging without an end date", () => {
    expect(
      countCalendarEvents(
        input({ bookings: [{ ...lodging, end: undefined }] }),
      ),
    ).toBe(1);
  });

  it("SHOULD leave insurance and cancelled bookings out", () => {
    expect(
      countCalendarEvents(
        input({
          bookings: [
            { ...flight, kind: BookingKind.INSURANCE },
            { ...flight, status: BookingStatus.CANCELLED },
          ],
        }),
      ),
    ).toBe(0);
  });

  it("SHOULD count timed items one by one AND the untimed ones once per day", () => {
    function item(id: string, over = {}) {
      return { id, kind: ItineraryItemKind.PLACE, ...over };
    }

    expect(
      countCalendarEvents(
        input({
          days: [
            {
              date: "2027-04-15",
              items: [
                item("a", { startTime: "10:00" }),
                item("b", { startTime: "13:00" }),
                item("c"),
                item("d", { kind: ItineraryItemKind.NOTE }),
                item("e", { kind: ItineraryItemKind.BOOKING }),
              ],
            },
            { date: "2027-05-30", items: [item("f", { startTime: "10:00" })] },
          ],
        }),
      ),
    ).toBe(3);
  });

  it("SHOULD honor the options AND add the trip event", () => {
    const days = [
      {
        date: "2027-04-15",
        items: [{ id: "a", kind: ItineraryItemKind.NOTE, startTime: "10:00" }],
      },
    ];

    expect(
      countCalendarEvents(
        input({ days, includeItinerary: false, includeTrip: true }),
      ),
    ).toBe(1);
    expect(countCalendarEvents(input({ days, includeTrip: true }))).toBe(2);
  });

  it("SHOULD keep only the trip event WHEN the trip is cancelled", () => {
    expect(
      countCalendarEvents(
        input({
          bookings: [flight],
          trip: { ...trip, status: TripStatus.CANCELLED },
        }),
      ),
    ).toBe(1);
  });

  it("SHOULD cut the total to the feed maximum", () => {
    expect(
      countCalendarEvents(input({ bookings: [flight, lodging], maxEvents: 2 })),
    ).toBe(2);
  });
});

describe("formatAgo", () => {
  const now = new Date("2027-01-10T12:00:00Z");

  it("SHOULD say minutes, hours and days in the language", () => {
    expect(formatAgo("2027-01-10T11:55:00Z", now, "en-US")).toBe(
      "5 minutes ago",
    );
    expect(formatAgo("2027-01-10T09:00:00Z", now, "en-US")).toBe("3 hours ago");
    expect(formatAgo("2027-01-09T12:00:00Z", now, "en-US")).toBe("yesterday");
  });

  it("SHOULD never say 0 minutes", () => {
    expect(formatAgo("2027-01-10T12:00:00Z", now, "en-US")).toBe(
      "1 minute ago",
    );
  });
});
