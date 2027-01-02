import {
  commentWhen,
  nameMap,
  ownerLine,
  stateLabel,
  toCommentRows,
} from "./CommentsUIModel";

const t = ((key: string, params?: Record<string, unknown>) =>
  params ? `${key}:${JSON.stringify(params)}` : key) as never;
const now = new Date(2026, 11, 24, 12, 0);

describe("commentWhen", () => {
  it("SHOULD show only the time WHEN the comment is of today", () => {
    expect(
      commentWhen(new Date(2026, 11, 24, 9, 5).toISOString(), {
        languageTag: "en-US",
        now,
      }),
    ).toBe("09:05");
  });

  it("SHOULD show the day AND month for another day", () => {
    expect(
      commentWhen(new Date(2026, 11, 18, 20, 10).toISOString(), {
        languageTag: "en-US",
        now,
      }),
    ).toMatch(/^18 dec 20:10$/i);
  });

  it("SHOULD be empty for an invalid date", () => {
    expect(commentWhen("x", { languageTag: "en-US", now })).toBe("");
  });
});

describe("toCommentRows", () => {
  const thread = {
    items: [
      {
        author: { id: "u-ana", name: "Ana" },
        body: "hi @{u-me}",
        canEdit: false,
        createdAt: new Date(2026, 11, 24, 8, 0).toISOString(),
        id: "c-1",
        mentions: ["u-me"],
        unread: true,
      },
      {
        body: "bye",
        canEdit: false,
        createdAt: new Date(2026, 11, 24, 8, 1).toISOString(),
        editedAt: "x",
        id: "c-2",
        mentions: [],
        unread: false,
      },
      {
        author: { id: "u-me", name: "Me" },
        body: "mine",
        canEdit: true,
        createdAt: new Date(2026, 11, 24, 8, 2).toISOString(),
        id: "c-3",
        mentions: [],
        unread: false,
      },
    ],
    members: [
      { id: "u-me", name: "Me" },
      { id: "u-ana", name: "Ana" },
    ],
    names: {},
    occurrence: {} as never,
  };

  it("SHOULD name the author, the former member AND the viewer", () => {
    const rows = toCommentRows({
      formerLabel: "Former",
      languageTag: "en-US",
      meId: "u-me",
      newIds: new Set(["c-1"]),
      now,
      thread,
      youLabel: "You",
    });

    expect(rows.map((row) => row.authorName)).toEqual(["Ana", "Former", "You"]);
    expect(rows[0]).toMatchObject({ isNew: true, mine: false });
    expect(rows[0].parts).toEqual([
      { mention: false, text: "hi " },
      { mention: true, text: "@Me" },
    ]);
    expect(rows[1].edited).toBe(true);
    expect(rows[2]).toMatchObject({ canEdit: true, mine: true });
  });

  it("SHOULD not let a local (sending) comment be edited", () => {
    const rows = toCommentRows({
      formerLabel: "Former",
      languageTag: "en-US",
      meId: "u-me",
      newIds: new Set(),
      now,
      thread: {
        ...thread,
        items: [
          {
            ...thread.items[2],
            canEdit: true,
            id: "local-1",
            local: "sending",
          },
        ],
      },
      youLabel: "You",
    });

    expect(rows[0]).toMatchObject({ canEdit: false, local: "sending" });
  });
});

describe("nameMap", () => {
  it("SHOULD merge the members AND the names of the leavers", () => {
    expect(
      nameMap({ members: [{ id: "a", name: "Ana" }], names: { b: null } }),
    ).toEqual({ a: "Ana", b: null });
  });
});

describe("stateLabel AND ownerLine", () => {
  const occurrence = {
    doneBy: { id: "u", name: "Ana" },
    markedAt: new Date(2026, 11, 24, 8, 12).toISOString(),
    ownerType: "FAMILY",
    ownerUserId: "u",
    state: "DONE",
  } as never;

  it("SHOULD say who did it AND when", () => {
    expect(stateLabel(occurrence, { languageTag: "en-US", now, t })).toContain(
      '"name":"Ana","time":"08:12"',
    );
  });

  it("SHOULD use the state name WHEN nobody did it", () => {
    expect(
      stateLabel({ state: "SKIPPED" } as never, {
        languageTag: "en-US",
        now,
        t,
      }),
    ).toBe("routines.comments.state.SKIPPED");
  });

  it("SHOULD name the owner, say any member OR hide it on a personal routine", () => {
    const members = [{ id: "u", name: "Ana" }];

    expect(ownerLine(occurrence, members, t)).toContain("Ana");
    expect(ownerLine({ ownerType: "FAMILY" } as never, members, t)).toBe(
      "routines.comments.owner.any",
    );
    expect(
      ownerLine({ ownerType: "USER" } as never, members, t),
    ).toBeUndefined();
  });
});
