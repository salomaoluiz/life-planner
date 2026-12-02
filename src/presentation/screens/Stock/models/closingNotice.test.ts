import { closingNoticeOf } from "./closingNotice";

const draft = {
  step: "NEW_ITEMS" as const,
  stepCount: 4,
  stepIndex: 2,
  updatedAt: "2026-12-02T10:00:00.000Z",
};
function lock(id: string) {
  return {
    at: "2026-12-02T10:00:00.000Z",
    by: { id, name: "Ana" },
    expiresAt: "2026-12-02T10:03:00.000Z",
  };
}

it("SHOULD show a draft WHEN nobody holds a valid lock", () => {
  expect(closingNoticeOf({ closingDraft: draft, userId: "u1" })).toEqual({
    count: 4,
    kind: "DRAFT",
    step: 2,
  });
});

it("SHOULD show the own lock as MINE AND another member's lock as OTHER with the name", () => {
  expect(
    closingNoticeOf({ closing: lock("u1"), closingDraft: draft, userId: "u1" }),
  ).toMatchObject({ kind: "MINE", step: 2 });
  expect(
    closingNoticeOf({ closing: lock("u2"), closingDraft: draft, userId: "u1" }),
  ).toEqual({ count: 4, kind: "OTHER", name: "Ana", step: 2 });
});

it("SHOULD default to step 1 of 4 WHEN a lock has no draft yet AND show nothing without lock or draft", () => {
  expect(closingNoticeOf({ closing: lock("u2"), userId: "u1" })).toMatchObject({
    count: 4,
    kind: "OTHER",
    step: 1,
  });
  expect(closingNoticeOf({ userId: "u1" })).toBeUndefined();
});
