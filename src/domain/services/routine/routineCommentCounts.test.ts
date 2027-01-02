import {
  addComments,
  clearUnread,
  commentsOnDay,
  commentsOnHistory,
  commentsOnOverdue,
  commentsOnWeek,
} from "./routineCommentCounts";

const target = { dueDate: "2026-12-24", taskId: "t-1" };
function item(taskId: string, comments?: { count: number; unread: boolean }) {
  return { comments, dueDate: "2026-12-24", taskId } as never;
}

describe("addComments", () => {
  it("SHOULD start a count at the delta AND keep the unread flag", () => {
    expect(addComments(1)(undefined)).toEqual({ count: 1, unread: false });
    expect(addComments(1)({ count: 2, unread: true })).toEqual({
      count: 3,
      unread: true,
    });
  });

  it("SHOULD drop the field at zero", () => {
    expect(addComments(-1)({ count: 1, unread: false })).toBeUndefined();
  });
});

describe("clearUnread", () => {
  it("SHOULD clear the flag AND keep the count", () => {
    expect(clearUnread({ count: 2, unread: true })).toEqual({
      count: 2,
      unread: false,
    });
    expect(clearUnread(undefined)).toBeUndefined();
  });
});

describe("the cached reads", () => {
  it("SHOULD patch only the target occurrence of a day", () => {
    const day = {
      items: [item("t-1"), item("t-2")],
      previous: [],
      upcoming: [],
      weekGoals: [],
    } as never;

    const next = commentsOnDay(day, target, addComments(1)) as unknown as {
      items: { comments?: unknown }[];
    };

    expect(next.items[0].comments).toEqual({ count: 1, unread: false });
    expect(next.items[1].comments).toBeUndefined();
  });

  it("SHOULD patch the week, the overdue read AND the history day", () => {
    const week = commentsOnWeek(
      { items: [item("t-1")] } as never,
      target,
      addComments(2),
    ) as unknown as { items: { comments: unknown }[] };
    const overdue = commentsOnOverdue(
      { missed: [item("t-1")], overdue: [] } as never,
      target,
      addComments(1),
    ) as unknown as { missed: { comments: unknown }[] };
    const history = commentsOnHistory(
      {
        days: [{ comments: { count: 1, unread: true }, date: "2026-12-24" }],
      } as never,
      target,
      addComments(-1),
    ) as unknown as { days: { comments?: unknown }[] };

    expect(week.items[0].comments).toEqual({ count: 2, unread: false });
    expect(overdue.missed[0].comments).toEqual({ count: 1, unread: false });
    expect(history.days[0].comments).toBeUndefined();
  });
});
