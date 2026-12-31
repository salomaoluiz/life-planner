import {
  MARINA,
  ME,
  personReportFixture,
  tEn,
  tPt,
} from "@screens/Routine/Summary/mocks/summary.fixtures";

import PersonReportUIModel from "./PersonReportUIModel";

function model(
  patch: Parameters<typeof personReportFixture>[0] = {},
  t = tEn,
  languageTag = "en-US",
) {
  return new PersonReportUIModel(personReportFixture(patch), {
    languageTag,
    meId: ME,
    t: t as never,
  });
}

it("SHOULD read the numbers of the card AND the rate tile (spec 183 FR 21)", () => {
  const person = model();

  expect(person.name).toBe("Marina");
  expect(person.rate).toEqual({
    caption: "27 of 32 closed times",
    title: "Completion on their turn",
    value: "84%",
  });
  expect(person.subtitle).toBe("December 2026 · until today");
  expect(person.summaryLine).toBe("Done 30 · Skipped 2 · Missed 5 · 56 weight");
  expect(person.load).toMatchObject({ label: "56 weight" });
  expect(person.covering).toEqual({
    by: "1 done by others on their turn",
    others: "Did 1 in someone else's place",
  });
});

it("SHOULD keep the counts of the chips AND hide the covering chip on a personal scope", () => {
  expect(model().chips).toEqual([
    { count: 4, filter: "ALL", label: "All · 4" },
    { count: 1, filter: "MISSED", label: "Missed · 1" },
    { count: 1, filter: "SKIPPED", label: "Skipped · 1" },
    { count: 2, filter: "COVERED", label: "In someone's place · 2" },
  ]);

  const personal = model({
    person: {
      ...personReportFixture().person,
      coveredByOthers: null,
      coveredOthers: null,
      load: null,
    },
  });

  expect(personal.chips.map((chip) => chip.filter)).not.toContain("COVERED");
  expect(personal.covering).toBeNull();
  expect(personal.load).toBeNull();
});

it("SHOULD group the rows by day AND write every relation with a state word", () => {
  const groups = model().groups;

  expect(groups.map((group) => group.heading)).toEqual([
    "wed Dec 23",
    "tue Dec 22",
    "fri Dec 18",
  ]);
  expect(groups[1].rows.map((row) => [row.state, row.line])).toEqual([
    ["BY_OTHER", "House · Done by You on their turn"],
    ["DONE", "House · in place of Pedro"],
  ]);
  expect(groups[0].rows[0]).toMatchObject({
    aria: "Feed Mel, Done, House · on their turn. Open task history",
    stateLabel: "Done",
  });
  expect(groups[2].rows[0]).toMatchObject({
    line: "House · on their turn · nobody marked it",
    state: "MISSED",
    stateLabel: "Missed",
  });
});

it("SHOULD write unowned, done ahead AND skipped with its reason", () => {
  const base = personReportFixture().items[0];
  const rows = model({
    items: [
      { ...base, daysEarly: 1, relation: "UNOWNED" },
      {
        ...base,
        dueDate: "2026-12-20",
        relation: "OWN",
        skipReason: "Away",
        skipReasonKey: "TRAVELING",
        state: "SKIPPED",
      },
      {
        ...base,
        doneById: null,
        dueDate: "2026-12-19",
        ownerUserId: "gone",
        relation: "IN_PLACE_OF",
      },
    ],
  }).groups.flatMap((group) => group.rows);

  expect(rows[0].line).toBe("House · any member · done 1 day before");
  expect(rows[1].line).toBe("House · Skipped · Traveling · Away");
  expect(rows[2].line).toBe("House · in place of Former member");
});

it("SHOULD end with the truncated footer WHEN the list is cut AND say it is empty", () => {
  expect(model({ truncated: true }).footer).toBe("Showing the latest 4");
  expect(model().footer).toBe("Each row opens the task history");
  expect(model({ items: [] }).isEmpty).toBe(true);
});

it("SHOULD title a former member AND read Portuguese", () => {
  expect(
    model({
      person: {
        ...personReportFixture().person,
        kind: "FORMER_MEMBER",
        name: null,
        userId: null,
        userKey: "fm-1",
      },
    }).name,
  ).toBe("Former member");

  const pt = model({}, tPt, "pt-BR");

  expect(pt.rate.title).toBe("Cumprimento na vez da pessoa");
  expect(pt.groups[0].heading).toBe("qua 23 dez");
  expect(MARINA).toBe("user-marina");
});

it("SHOULD word the covering of the viewer AND of another member with AND without covers", () => {
  const base = personReportFixture().person;
  const viewer = model({
    person: { ...base, coveredByOthers: 2, kind: "VIEWER" },
  });
  const viewerNone = model({
    person: { ...base, coveredByOthers: 0, kind: "VIEWER" },
  });
  const memberNone = model({ person: { ...base, coveredByOthers: null } });

  expect(viewer.covering?.by).toBe("2 done by others on your turn");
  expect(viewerNone.covering?.by).not.toBe(viewer.covering?.by);
  expect(memberNone.covering?.by).not.toBe(model().covering?.by);
});

it("SHOULD size the load bar without a fair share AND with an empty load", () => {
  const base = personReportFixture().person;

  expect(model({ person: { ...base, fairShare: null } }).load).toMatchObject({
    fairRatio: undefined,
  });
  expect(
    model({ person: { ...base, fairShare: 0, load: 0 } }).load,
  ).toMatchObject({ fairRatio: undefined, ratio: 0 });
  expect(
    model({ person: { ...base, fairShare: 30, load: 60 } }).load?.fairRatio,
  ).toBeGreaterThan(0);
});

it("SHOULD name the viewer, a member without a name AND write the closed period without the until today", () => {
  const base = personReportFixture().person;

  expect(model({ person: { ...base, kind: "VIEWER" } }).name).toBe("You");
  expect(model({ person: { ...base, name: null } }).name).toBe("Former member");
  expect(
    model({
      period: { ...personReportFixture().period, current: false },
    }).subtitle,
  ).toBe("December 2026");
});

it("SHOULD leave the weight out of the summary line WHEN there is no load", () => {
  const base = personReportFixture().person;

  expect(model({ person: { ...base, load: null } }).summaryLine).toBe(
    "Done 30 · Skipped 2 · Missed 5",
  );
});

it("SHOULD write a skip with an unknown key, with only a reason AND with no reason", () => {
  const base = personReportFixture().items[0];
  const skipped = {
    ...base,
    relation: "OWN" as const,
    state: "SKIPPED" as const,
  };
  const rows = model({
    items: [
      { ...skipped, skipReason: null, skipReasonKey: "OTHER" },
      {
        ...skipped,
        dueDate: "2026-12-20",
        skipReason: "Away",
        skipReasonKey: null,
      },
      {
        ...skipped,
        dueDate: "2026-12-19",
        skipReason: null,
        skipReasonKey: null,
      },
    ],
  }).groups.flatMap((group) => group.rows);

  expect(rows[0].line).toBe("House · Skipped · Skipped");
  expect(rows[1].line).toBe("House · Skipped · Away");
  expect(rows[2].line).toBe("House · Skipped");
});
