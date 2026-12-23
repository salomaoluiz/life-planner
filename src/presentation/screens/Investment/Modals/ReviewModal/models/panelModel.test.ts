import {
  bpFraction,
  hasSector,
  isLocalDay,
  limitBar,
  limitKind,
  localDayOf,
} from "./panelModel";

describe("limitKind", () => {
  it.each([
    [720, 1000, "ok"],
    [1840, 2000, "near"],
    [1000, 1000, "near"],
    [1200, 1000, "over"],
    [720, null, "none"],
    [null, 1000, "none"],
  ] as const)(
    "SHOULD classify %s of the limit %s as %s",
    (current, max, expected) => {
      expect(limitKind(current, max)).toBe(expected);
    },
  );

  it("SHOULD not be near WHEN the room is exactly 20% of the limit", () => {
    expect(limitKind(800, 1000)).toBe("ok");
  });
});

describe("limitBar", () => {
  it("SHOULD put the tick inside the track WHEN under the limit", () => {
    const bar = limitBar(720, 1000);

    expect(bar.tick).toBeCloseTo(0.8);
    expect(bar.progress).toBeCloseTo(0.576);
  });

  it("SHOULD keep the share inside the track WHEN over the limit", () => {
    const bar = limitBar(2000, 1000);

    expect(bar.progress).toBe(1);
    expect(bar.tick).toBeCloseTo(0.5);
  });

  it("SHOULD draw the plain share with no tick WHEN there is no limit", () => {
    expect(limitBar(720, null)).toEqual({ progress: 0.072, tick: undefined });
    expect(limitBar(null, null)).toEqual({ progress: 0, tick: undefined });
  });
});

describe("helpers", () => {
  it("SHOULD compare the local day of an instant", () => {
    const iso = new Date(2026, 11, 22, 10, 5).toISOString();

    expect(isLocalDay(iso, "2026-12-22")).toBe(true);
    expect(isLocalDay(iso, "2026-12-21")).toBe(false);
    expect(localDayOf(iso)).toBe("2026-12-22");
  });

  it("SHOULD turn basis points into a fraction AND detect an empty sector", () => {
    expect(bpFraction(1840)).toBe(0.184);
    expect(hasSector("Banks")).toBe(true);
    expect(hasSector(" ")).toBe(false);
    expect(hasSector(null)).toBe(false);
  });
});
