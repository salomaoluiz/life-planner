import RoutineCommentModel from "./RoutineCommentModel";

describe("toCounts", () => {
  it("SHOULD map the count AND the unread flag", () => {
    expect(RoutineCommentModel.toCounts({ count: 3, unread: true })).toEqual({
      count: 3,
      unread: true,
    });
  });

  it("SHOULD return undefined when absent or zero", () => {
    expect(RoutineCommentModel.toCounts(undefined)).toBeUndefined();
    expect(
      RoutineCommentModel.toCounts({ count: 0, unread: false }),
    ).toBeUndefined();
  });
});

describe("toItem", () => {
  it("SHOULD map a full comment", () => {
    expect(
      RoutineCommentModel.toItem({
        author: { id: "u-1", name: "Ana" },
        body: "hi @{u-2}",
        canEdit: true,
        createdAt: "2026-12-24T11:14:00Z",
        editedAt: "2026-12-24T11:20:00Z",
        id: "c-1",
        mentions: ["u-2"],
        unread: true,
      }),
    ).toEqual({
      author: { id: "u-1", name: "Ana" },
      body: "hi @{u-2}",
      canEdit: true,
      createdAt: "2026-12-24T11:14:00Z",
      editedAt: "2026-12-24T11:20:00Z",
      id: "c-1",
      mentions: ["u-2"],
      unread: true,
    });
  });

  it("SHOULD treat a missing author as a former member AND default the flags", () => {
    const item = RoutineCommentModel.toItem({ body: "x", id: "c-1" });

    expect(item.author).toBeUndefined();
    expect(item).toMatchObject({ canEdit: false, mentions: [], unread: false });
  });
});

describe("toThread", () => {
  it("SHOULD map the occurrence, the items, the members AND the names", () => {
    const thread = RoutineCommentModel.toThread({
      items: [{ body: "x", id: "c-1" }],
      members: [{ id: "u-1", name: "Ana" }],
      names: { u8: "Bia", u9: null },
      occurrence: {
        dueDate: "2026-12-24",
        markNote: { at: "t", by: { id: "u-1", name: "Ana" }, text: "note" },
        ownerType: "FAMILY",
        readOnly: true,
        routineName: "R",
        state: "DONE",
        taskId: "t-1",
        taskName: "T",
      },
    });

    expect(thread.members).toEqual([{ id: "u-1", name: "Ana" }]);
    expect(thread.names).toEqual({ u8: "Bia", u9: null });
    expect(thread.occurrence).toMatchObject({
      markNote: { at: "t", by: { id: "u-1", name: "Ana" }, text: "note" },
      ownerType: "FAMILY",
      readOnly: true,
      state: "DONE",
    });
  });

  it("SHOULD fall back to PENDING for an unknown state AND to empty lists", () => {
    const thread = RoutineCommentModel.toThread({
      occurrence: { state: "UPCOMING" },
    });

    expect(thread.occurrence.state).toBe("PENDING");
    expect(thread.items).toEqual([]);
    expect(thread.members).toEqual([]);
    expect(thread.names).toEqual({});
  });
});
