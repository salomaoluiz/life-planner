import {
  bucketLabel,
  canShift,
  periodRange,
  periodSubtitle,
  periodTitle,
  previousLabel,
  shiftPeriod,
  switchKind,
  weekRange,
} from "./periodLabels";

function t(key: string, params?: Record<string, unknown>) {
  return `${key}${params ? JSON.stringify(params) : ""}`;
}

it("SHOULD build the title of a week AND of a month (spec 183)", () => {
  expect(
    periodTitle(
      { end: "2026-12-27", kind: "WEEK", start: "2026-12-21" },
      "en-US",
      t as never,
    ),
  ).toBe('routines.summary.period.week{"from":"Dec 21","to":"27"}');
  expect(
    periodTitle(
      { end: "2026-12-31", kind: "MONTH", start: "2026-12-01" },
      "en-US",
      t as never,
    ),
  ).toBe("December 2026");
  expect(
    periodTitle(
      { end: "2026-12-31", kind: "MONTH", start: "2026-12-01" },
      "pt-BR",
      t as never,
    ),
  ).toBe("Dezembro de 2026");
});

it("SHOULD write a week across two months with both months AND the day first in Portuguese", () => {
  expect(weekRange("2026-12-28", "2027-01-03", "en-US")).toEqual({
    from: "Dec 28",
    to: "Jan 3",
  });
  expect(weekRange("2026-12-21", "2026-12-27", "pt-BR")).toEqual({
    from: "21",
    to: "27 dez",
  });
});

it("SHOULD give the subtitle of the current AND of a closed period", () => {
  expect(
    periodSubtitle(
      { current: true, kind: "WEEK" },
      "2026-12-24",
      "en-US",
      t as never,
    ),
  ).toBe('routines.summary.period.currentWeek{"today":"Thu 24"}');
  expect(
    periodSubtitle(
      { current: false, kind: "MONTH" },
      "2026-12-24",
      "en-US",
      t as never,
    ),
  ).toBe("routines.summary.period.closedMonth");
});

it("SHOULD label the previous period AND the buckets", () => {
  expect(previousLabel("WEEK", "2026-12-14", "en-US", t as never)).toBe(
    "routines.summary.previous.week",
  );
  expect(previousLabel("MONTH", "2026-11-01", "en-US", t as never)).toBe(
    'routines.summary.previous.month{"month":"November"}',
  );
  expect(
    bucketLabel({ from: "2026-12-01", to: "2026-12-06" }, "MONTH", "en-US"),
  ).toBe("1–6");
  expect(
    bucketLabel({ from: "2026-12-21", to: "2026-12-21" }, "WEEK", "en-US"),
  ).toBe("mon 21");
  expect(
    bucketLabel({ from: "2026-12-21", to: "2026-12-21" }, "WEEK", "pt-BR"),
  ).toBe("seg 21");
});

it("SHOULD shift by 7 days or by a month AND stop at both ends of the range", () => {
  expect(shiftPeriod("WEEK", "2026-12-21", -1)).toBe("2026-12-14");
  expect(shiftPeriod("MONTH", "2026-12-01", -1)).toBe("2026-11-01");
  expect(shiftPeriod("MONTH", "2026-01-01", -1)).toBe("2025-12-01");

  const range = periodRange("MONTH", "2026-12-24");

  expect(range).toEqual({ first: "2025-12-01", last: "2026-12-01" });
  expect(canShift(range, "2025-12-01", "MONTH", -1)).toBe(false);
  expect(canShift(range, "2026-12-01", "MONTH", 1)).toBe(false);
  expect(canShift(range, "2026-11-01", "MONTH", 1)).toBe(true);
  expect(periodRange("WEEK", "2026-12-24")).toEqual({
    first: "2025-12-22",
    last: "2026-12-21",
  });
});

it("SHOULD keep the reference day WHEN the kind changes", () => {
  expect(
    switchKind({
      countUntil: "2026-12-20",
      from: "WEEK",
      start: "2026-12-14",
      to: "MONTH",
      today: "2026-12-24",
    }),
  ).toBe("2026-12-01");
  expect(
    switchKind({
      countUntil: "2026-11-30",
      from: "MONTH",
      start: "2026-11-01",
      to: "WEEK",
      today: "2026-12-24",
    }),
  ).toBe("2026-11-30");
  expect(
    switchKind({
      countUntil: "2025-12-31",
      from: "MONTH",
      start: "2025-12-01",
      to: "WEEK",
      today: "2026-12-24",
    }),
  ).toBe("2025-12-29");
});

it("SHOULD label a one day bucket of a month AND the subtitle of a closed week", () => {
  expect(
    bucketLabel({ from: "2026-12-28", to: "2026-12-28" }, "MONTH", "en-US"),
  ).toBe("28");
  expect(
    periodSubtitle(
      { current: false, kind: "WEEK" },
      "2026-12-24",
      "en-US",
      t as never,
    ),
  ).toBe("routines.summary.period.closedWeek");
});

it("SHOULD clamp the switched start to the first AND to the last period of the range", () => {
  expect(
    switchKind({
      countUntil: "2025-11-30",
      from: "MONTH",
      start: "2025-11-01",
      to: "WEEK",
      today: "2026-12-24",
    }),
  ).toBe("2025-12-22");
  expect(
    switchKind({
      countUntil: "2027-02-28",
      from: "MONTH",
      start: "2027-02-01",
      to: "MONTH",
      today: "2026-12-24",
    }),
  ).toBe("2026-12-01");
});
