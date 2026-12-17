import { TripStatus } from "@domain/entities/travel/TripEntities";

import {
  countdownOf,
  daysBetween,
  durationDays,
  formatDay,
  formatRange,
  localToday,
  suggestionWhen,
  toPickerDate,
} from "./tripDates";

const trip = {
  endDate: "2027-04-26",
  startDate: "2027-04-12",
  status: TripStatus.PLANNING,
};

describe("days", () => {
  it("SHOULD count days between two ISO days AND the duration with both ends", () => {
    expect(daysBetween("2027-04-12", "2027-04-26")).toBe(14);
    expect(daysBetween("2027-04-26", "2027-04-12")).toBe(-14);
    expect(daysBetween("2027-03-27", "2027-03-29")).toBe(2);
    expect(durationDays(trip)).toBe(15);
    expect(
      durationDays({ endDate: "2027-04-12", startDate: "2027-04-12" }),
    ).toBe(1);
    expect(durationDays({ endDate: undefined, startDate: undefined })).toBe(0);
    expect(durationDays({ endDate: "2027-04-12", startDate: undefined })).toBe(
      0,
    );
  });

  it("SHOULD read the local day AND turn a day into a noon date", () => {
    expect(localToday(new Date(2027, 0, 5, 23, 59))).toBe("2027-01-05");
    expect(toPickerDate("2027-04-12").getDate()).toBe(12);
    expect(toPickerDate("2027-04-12").getHours()).toBe(12);
  });
});

describe("countdownOf", () => {
  it("SHOULD count the days to go, tomorrow AND today before and on the start", () => {
    expect(countdownOf(trip, "2026-12-04")).toEqual({
      count: 129,
      kind: "toGo",
    });
    expect(countdownOf(trip, "2027-04-11")).toEqual({ kind: "tomorrow" });
    expect(countdownOf(trip, "2027-04-12")).toEqual({ kind: "today" });
  });

  it("SHOULD say the day of the trip while it lasts AND nothing after the return", () => {
    expect(countdownOf(trip, "2027-04-13")).toEqual({
      day: 2,
      kind: "day",
      total: 15,
    });
    expect(countdownOf(trip, "2027-04-26")).toEqual({
      day: 15,
      kind: "day",
      total: 15,
    });
    expect(countdownOf(trip, "2027-04-27")).toBeNull();
  });

  it("SHOULD say nothing for a done or cancelled trip", () => {
    expect(
      countdownOf({ ...trip, status: TripStatus.DONE }, "2027-01-01"),
    ).toBeNull();
    expect(
      countdownOf({ ...trip, status: TripStatus.CANCELLED }, "2027-01-01"),
    ).toBeNull();
  });
});

describe("suggestionWhen", () => {
  it("SHOULD name today, yesterday AND the days ago since the start of a trip", () => {
    expect(suggestionWhen(trip, TripStatus.IN_PROGRESS, "2027-04-12")).toEqual({
      kind: "today",
    });
    expect(suggestionWhen(trip, TripStatus.IN_PROGRESS, "2027-04-13")).toEqual({
      kind: "yesterday",
    });
    expect(suggestionWhen(trip, TripStatus.IN_PROGRESS, "2027-04-15")).toEqual({
      count: 3,
      kind: "ago",
    });
  });

  it("SHOULD count from the end of the trip to finish it", () => {
    expect(suggestionWhen(trip, TripStatus.DONE, "2027-04-27")).toEqual({
      kind: "yesterday",
    });
    expect(suggestionWhen(trip, TripStatus.DONE, "2027-04-20")).toEqual({
      kind: "today",
    });
  });
});

describe("formatRange", () => {
  it("SHOULD omit the year when both dates are in the current year", () => {
    expect(formatRange(trip, "en-US", "2027-01-01")).toBe("Apr 12 – Apr 26");
  });

  it("SHOULD show the year once for a trip in one other year AND on both for two years", () => {
    expect(formatRange(trip, "en-US", "2026-12-04")).toBe(
      "Apr 12 – Apr 26, 2027",
    );
    expect(
      formatRange(
        { endDate: "2028-01-03", startDate: "2027-12-28" },
        "en-US",
        "2027-06-01",
      ),
    ).toBe("Dec 28, 2027 – Jan 3, 2028");
  });

  it("SHOULD follow the language", () => {
    expect(formatRange(trip, "pt-BR", "2026-12-04")).toBe(
      "12 abr – 26 abr 2027",
    );
  });
});

describe("formatDay", () => {
  it("SHOULD show the year only outside the current year", () => {
    expect(formatDay("2027-04-12", "en-US", "2027-01-01")).toBe("Apr 12");
    expect(formatDay("2027-04-12", "en-US", "2026-12-04")).toBe("Apr 12, 2027");
    expect(formatDay("2027-04-12", "pt-BR", "2026-12-04")).toBe("12 abr 2027");
  });
});
