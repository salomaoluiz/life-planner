import {
  MARINA,
  ME,
  PEDRO,
  reportFixture,
  tEn,
  tPt,
} from "../mocks/summary.fixtures";
import RoutineSummaryUIModel from "./RoutineSummaryUIModel";

function model(
  patch: Parameters<typeof reportFixture>[0] = {},
  ctx: { languageTag?: string; t?: typeof tEn } = {},
) {
  return new RoutineSummaryUIModel(reportFixture(patch), {
    languageTag: ctx.languageTag ?? "en-US",
    meId: ME,
    t: (ctx.t ?? tEn) as never,
  });
}

describe("the overview tiles (spec 183 acceptance 2)", () => {
  it("SHOULD read December against November, whole while the month is current", () => {
    expect(model().tiles).toEqual({
      done: { caption: "November: 118 (whole month)", value: "93" },
      missed: { caption: "November: 24 (whole month)", value: "17" },
      rate: { caption: "+2 points vs November", value: "85%" },
      skipped: { caption: "not counted in the %", value: "8" },
    });
  });

  it("SHOULD drop the whole word WHEN the period is closed", () => {
    const closed = model({
      period: { ...reportFixture().period, current: false },
    });

    expect(closed.tiles.done.caption).toBe("November: 118");
  });

  it("SHOULD say same, a negative delta AND hide the delta WHEN a rate is null", () => {
    const base = reportFixture().overview;

    expect(
      model({ overview: { ...base, rateDelta: 0 } }).tiles.rate.caption,
    ).toBe("same as November");
    expect(
      model({ overview: { ...base, rateDelta: -1 } }).tiles.rate.caption,
    ).toBe("−1 point vs November");
    expect(
      model({ overview: { ...base, rate: null, rateDelta: null } }).tiles.rate,
    ).toEqual({ caption: undefined, value: "—" });
  });

  it("SHOULD name last week for a week", () => {
    const week = model({
      period: { ...reportFixture().period, kind: "WEEK" },
    });

    expect(week.tiles.done.caption).toBe("last week: 118 (whole week)");
  });

  it("SHOULD title the block by the owners in scope", () => {
    expect(model().heading).toBe("Family overview");
    expect(
      model({ owners: [{ id: ME, name: null, type: "USER" as never }] })
        .heading,
    ).toBe("Overview");
  });
});

describe("the period bar", () => {
  it("SHOULD disable the arrows at both ends of the range", () => {
    expect(model().arrows).toEqual({ next: false, prev: true });
    expect(
      model({
        period: { ...reportFixture().period, start: "2025-12-01" },
      }).arrows,
    ).toEqual({ next: true, prev: false });
  });
});

describe("the chart", () => {
  it("SHOULD build dashed missed segments, labels above AND under, AND a dimmed placeholder", () => {
    const chart = model().chartFor(false);

    expect(chart.title).toBe("Done × missed per week");
    expect(chart.columns[0]).toMatchObject({
      key: "2026-12-01",
      label: "1–6",
      topLabel: "21 · 3",
    });
    expect(chart.columns[0].segments).toEqual([
      { radius: 0, tone: "income", value: 21 },
      { dashed: true, radius: 6, tone: "expense", value: 3 },
    ]);
    expect(chart.columns[2]).toMatchObject({
      dimmed: true,
      label: "28–31",
      placeholder: true,
      topLabel: "—",
    });
    expect(chart.accessibilityLabel).toContain("1–6: 21 done, 3 missed");
    expect(chart.accessibilityLabel).toContain("28–31: not yet");
  });

  it("SHOULD use the phone radius WHEN compact", () => {
    expect(model().chartFor(true).columns[0].segments[1].radius).toBe(5);
  });
});

describe("the person cards (spec 183 FR 13-17)", () => {
  it("SHOULD keep the order of the API AND never expose a position", () => {
    const cards = model().people;

    expect(cards.map((card) => card.userKey)).toEqual([
      ME,
      MARINA,
      PEDRO,
      "fm-0123456789",
    ]);
    expect(cards.map((card) => card.name)).toEqual([
      "You",
      "Marina",
      "Pedro",
      "Former member",
    ]);
    expect(JSON.stringify(cards)).not.toMatch(/rank|best|worst|medal/i);
  });

  it("SHOULD cycle the tones by position AND label the card", () => {
    const cards = model().people;

    expect(cards.map((card) => card.tone)).toEqual([
      "accent",
      "warning",
      "income",
      "accent",
    ]);
    expect(cards[1].aria).toBe(
      "Marina: 84% completion, 30 done, 5 missed. Open occurrences",
    );
  });

  it("SHOULD write the covering lines for the viewer AND for another person, with the zero cases", () => {
    const cards = model().people;

    expect(cards[0].covered).toBe("Did 3 in someone else's place");
    expect(cards[0].coveredBy).toBe("None done by others on your turn");
    expect(cards[1].coveredBy).toBe("1 done by others on their turn");
    expect(cards[2].coveredBy).toBe("3 done by others on their turn");
    expect(cards[3].coveredBy).toBe("None done by others on their turn");
  });

  it("SHOULD give the load ratio AND the fair share tick on one scale", () => {
    const [first, second] = model().people;

    expect(first.loadText).toBe("70 weight");
    expect(first.loadRatio).toBeGreaterThan(second.loadRatio ?? 0);
    expect(first.fairRatio).toBeCloseTo(53 / (70 * 1.1));
  });

  it("SHOULD drop the load AND the covering on a personal scope", () => {
    const personal = model({
      fairShare: null,
      people: [
        {
          ...reportFixture().people[0],
          coveredByOthers: null,
          coveredOthers: null,
          load: null,
        },
      ],
      unowned: null,
    });

    expect(personal.people[0]).toMatchObject({
      covered: undefined,
      coveredBy: undefined,
      fairRatio: undefined,
      loadRatio: undefined,
      loadText: undefined,
    });
    expect(personal.unowned).toBeNull();
  });

  it("SHOULD show the no fixed owner line only with tasks of nobody", () => {
    expect(model().unowned).toEqual({
      body: '"Any member" and "several" tasks: the done ones count for who did them; the missed ones stay here, blaming nobody',
      count: "3 missed",
    });
    expect(
      model({ unowned: { hasTasks: false, missed: 0, skipped: 0 } }).unowned,
    ).toBeNull();
  });
});

describe("the routines AND the highlights", () => {
  it("SHOULD tag archived routines AND show the owner only with more than one owner", () => {
    const rows = model().routineRows;

    expect(rows[0]).toMatchObject({
      archived: undefined,
      missed: "11 missed",
      owner: "Silva family",
      rate: "80%",
      ratio: 0.8,
    });
    expect(rows[1]).toMatchObject({ archived: "Archived", owner: "Personal" });
    expect(
      model({ owners: [reportFixture().owners[1]] }).routineRows[0].owner,
    ).toBeUndefined();
  });

  it("SHOULD read streaks in weeks WHEN the unit is a week", () => {
    expect(model().streaks.map((row) => row.value)).toEqual([
      "21 in a row",
      "3 weeks",
    ]);
  });

  it("SHOULD write the alerts: ended by name, open, ended skipped AND yours", () => {
    const base = reportFixture().highlights.alerts[0];

    expect(model().alerts[0]).toMatchObject({
      tail: "Ended: Pedro did it on Dec 22.",
      text: "Clean the bathroom: 3 times in a row not done on Pedro's turn (Dec 1–15)",
    });
    expect(
      model({
        highlights: {
          ...reportFixture().highlights,
          alerts: [
            { ...base, endedById: null, endedOn: null, endedState: null },
          ],
        },
      }).alerts[0].tail,
    ).toBe("Still open.");
    expect(
      model({
        highlights: {
          ...reportFixture().highlights,
          alerts: [
            { ...base, endedById: null, endedState: "SKIPPED" as const },
          ],
        },
      }).alerts[0].tail,
    ).toBe("Ended: skipped on Dec 22.");
    expect(
      model({
        highlights: {
          ...reportFixture().highlights,
          alerts: [{ ...base, endedById: ME, userId: ME }],
        },
      }).alerts[0],
    ).toMatchObject({
      tail: "Ended: You did it on Dec 22.",
      text: expect.stringContaining("on your turn"),
    });
  });

  it("SHOULD name a former member WHEN the id is unknown AND give the empty alert copy", () => {
    const base = reportFixture().highlights.alerts[0];

    expect(
      model({
        highlights: {
          ...reportFixture().highlights,
          alerts: [{ ...base, userId: "gone" }],
        },
      }).alerts[0].text,
    ).toContain("Former member's turn");
    expect(model().alertsEmpty).toBe("No turn alert this month.");
  });
});

describe("the states AND the Portuguese copy", () => {
  it("SHOULD flag no routines AND nothing closed", () => {
    expect(model().states).toEqual({ noRoutines: false, nothingClosed: false });
    expect(model({ hasRoutines: false }).states.noRoutines).toBe(true);
    expect(
      model({
        overview: {
          ...reportFixture().overview,
          done: 0,
          missed: 0,
          skipped: 0,
        },
      }).states.nothingClosed,
    ).toBe(true);
  });

  it("SHOULD read the period in Portuguese", () => {
    const pt = model({}, { languageTag: "pt-BR", t: tPt });

    expect(pt.period.title).toBe("Dezembro de 2026");
    expect(pt.tiles.rate.caption).toBe("+2 pontos vs novembro");
    expect(pt.people[0].name).toBe("Você");
  });
});

it("SHOULD read the counts as an em dash WHEN nothing closed in the period (FR 20)", () => {
  const empty = model({
    overview: {
      ...reportFixture().overview,
      done: 0,
      missed: 0,
      rate: null,
      rateDelta: null,
      skipped: 0,
    },
  });

  expect(empty.tiles.rate.value).toBe("—");
  expect(empty.tiles.done.value).toBe("—");
  expect(empty.tiles.skipped.value).toBe("—");
});
