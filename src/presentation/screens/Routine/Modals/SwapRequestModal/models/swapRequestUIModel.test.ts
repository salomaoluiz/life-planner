import {
  expiryEstimate,
  overdueMoment,
  summaryLines,
} from "./swapRequestUIModel";

function t(key: string, params?: Record<string, unknown>) {
  return `${key}|${Object.values(params ?? {}).join("|")}`;
}
const base = {
  languageTag: "en-US",
  t: t as never,
  today: "2026-12-23",
};
const task = {
  dueDate: "2026-12-23",
  name: "Dishes",
  time: { kind: "EXACT", time: "20:00" },
} as never;

describe("overdueMoment", () => {
  it("SHOULD give the exact time, the end of a period OR the next midnight", () => {
    expect(
      overdueMoment("2026-12-23", { kind: "EXACT", time: "20:00" }),
    ).toEqual({ day: "2026-12-23", time: "20:00" });
    expect(
      overdueMoment("2026-12-23", { kind: "PERIOD", period: "MORNING" }),
    ).toEqual({ day: "2026-12-23", time: "12:00" });
    expect(
      overdueMoment("2026-12-23", { kind: "PERIOD", period: "AFTERNOON" }),
    ).toEqual({ day: "2026-12-23", time: "18:00" });
    expect(
      overdueMoment("2026-12-23", { kind: "PERIOD", period: "EVENING" }),
    ).toEqual({ day: "2026-12-24", time: "00:00" });
    expect(overdueMoment("2026-12-23", { kind: "ANY" })).toEqual({
      day: "2026-12-24",
      time: "00:00",
    });
  });
});

describe("expiryEstimate", () => {
  it("SHOULD use the earliest of the occurrences", () => {
    expect(
      expiryEstimate({
        ...base,
        occurrences: [
          { dueDate: "2026-12-25", time: { kind: "ANY" } },
          { dueDate: "2026-12-23", time: { kind: "EXACT", time: "20:00" } },
        ],
      }),
    ).toBe("routines.swap.when.today|20:00");
  });
});

describe("summaryLines", () => {
  it("SHOULD describe a pass to a person", () => {
    const lines = summaryLines({
      ...base,
      kind: "PASS",
      option: null,
      targetFamily: false,
      targetName: "Marina",
      task,
    });

    expect(lines).toHaveLength(3);
    expect(lines[0]).toContain("routines.swap.modal.passPerson|Marina|Dishes");
    expect(lines[2]).toContain("passPerson3");
  });

  it("SHOULD describe a pass to the whole family", () => {
    const lines = summaryLines({
      ...base,
      kind: "PASS",
      option: null,
      targetFamily: true,
      targetName: "",
      task,
    });

    expect(lines[0]).toContain("passOpen|");
    expect(lines).toHaveLength(3);
  });

  it("SHOULD describe a swap WITHOUT AND WITH the chosen occurrence", () => {
    const without = summaryLines({
      ...base,
      kind: "SWAP",
      option: null,
      targetFamily: false,
      targetName: "Marina",
      task,
    });
    const option = {
      dueDate: "2026-12-24",
      taskName: "Trash",
      time: { kind: "ANY" },
    } as never;
    const withOption = summaryLines({
      ...base,
      kind: "SWAP",
      option,
      targetFamily: false,
      targetName: "Marina",
      task,
    });

    expect(without).toHaveLength(2);
    expect(withOption).toHaveLength(3);
    expect(withOption[1]).toContain("swap2|Trash|");
  });
});
