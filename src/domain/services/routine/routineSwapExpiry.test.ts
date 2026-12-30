import { expiryLabel, isExpired } from "./routineSwapExpiry";

describe("expiryLabel", () => {
  it("SHOULD say today with the clock of the viewer zone", () => {
    expect(
      expiryLabel(
        "2026-12-23T23:00:00.000Z",
        new Date("2026-12-23T15:00:00.000Z"),
        "en-US",
        "America/Sao_Paulo",
      ),
    ).toEqual({ key: "today", time: "20:00" });
  });

  it("SHOULD say tomorrow after midnight in the viewer zone, not in UTC", () => {
    expect(
      expiryLabel(
        "2026-12-24T02:00:00.000Z",
        new Date("2026-12-23T15:00:00.000Z"),
        "en-US",
        "America/Sao_Paulo",
      ).key,
    ).toBe("today");
    expect(
      expiryLabel(
        "2026-12-24T04:00:00.000Z",
        new Date("2026-12-23T15:00:00.000Z"),
        "en-US",
        "America/Sao_Paulo",
      ).key,
    ).toBe("tomorrow");
  });

  it("SHOULD give the short date for a later day", () => {
    expect(
      expiryLabel(
        "2026-12-25T15:00:00.000Z",
        new Date("2026-12-23T15:00:00.000Z"),
        "en-US",
        "UTC",
      ),
    ).toEqual({ date: "Fri 25", key: "date", time: "15:00" });
  });

  it("SHOULD show another time for a viewer in another zone", () => {
    const now = new Date("2026-12-23T10:00:00.000Z");

    expect(
      expiryLabel("2026-12-23T23:00:00.000Z", now, "en-US", "UTC").time,
    ).toBe("23:00");
    expect(
      expiryLabel("2026-12-23T23:00:00.000Z", now, "en-US", "Asia/Tokyo"),
    ).toMatchObject({ key: "tomorrow", time: "08:00" });
  });

  it("SHOULD fall back to the device zone for an unknown zone", () => {
    expect(
      expiryLabel(
        "2026-12-23T12:00:00.000Z",
        new Date("2026-12-23T11:00:00.000Z"),
        "en-US",
        "Not/AZone",
      ).time,
    ).toMatch(/^\d{2}:\d{2}$/);
  });
});

describe("isExpired", () => {
  it("SHOULD be expired at the exact instant and after, not before", () => {
    const at = "2026-12-23T20:00:00.000Z";

    expect(isExpired(at, new Date("2026-12-23T19:59:59.999Z"))).toBe(false);
    expect(isExpired(at, new Date("2026-12-23T20:00:00.000Z"))).toBe(true);
    expect(isExpired(at, new Date("2026-12-23T20:00:01.000Z"))).toBe(true);
  });
});

describe("shortDate parts", () => {
  it("SHOULD fall back to an empty label WHEN the formatter gives no weekday or day", () => {
    const original = Intl.DateTimeFormat;
    let calls = 0;

    jest.spyOn(Intl, "DateTimeFormat").mockImplementation(((
      languageTag: string,
      options: Intl.DateTimeFormatOptions,
    ) => {
      const real = new original(languageTag, options);

      calls += 1;

      return calls === 4
        ? { formatToParts: () => [] }
        : (real as Intl.DateTimeFormat);
    }) as never);

    const label = expiryLabel(
      "2026-12-25T15:00:00.000Z",
      new Date("2026-12-23T15:00:00.000Z"),
      "en-US",
      "UTC",
    );

    jest.restoreAllMocks();

    expect(label.date).toBe("");
  });
});
