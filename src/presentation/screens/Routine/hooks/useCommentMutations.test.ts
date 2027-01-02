import { act, renderHook } from "@testing-library/react-native";

import { useCases } from "@application/useCases";
import { RoutineRefused } from "@domain/entities/errors";
import { updateCachedFetcherData } from "@infrastructure/fetcher";

import useCommentMutations from "./useCommentMutations";

jest.mock("@infrastructure/fetcher");
jest.mock("@application/useCases", () => ({
  useCases: {
    createOccurrenceCommentUseCase: { execute: jest.fn() },
    deleteOccurrenceCommentUseCase: { execute: jest.fn() },
    markOccurrenceCommentsReadUseCase: { execute: jest.fn() },
    updateOccurrenceCommentUseCase: { execute: jest.fn() },
  },
}));

const me = { id: "u-1", name: "Ana" };
const created = {
  author: me,
  body: "hi",
  canEdit: true,
  createdAt: "2026-12-24T10:00:00Z",
  id: "c-1",
  mentions: [],
  unread: false,
};

// What each cache key prefix was asked to change, applied to a sample value.
function applied(key: string, sample: unknown) {
  const call = jest
    .mocked(updateCachedFetcherData)
    .mock.calls.filter(([cacheKey]) => cacheKey.join("/").includes(key))
    .at(-1);

  return (call?.[1] as (data: unknown, key: unknown[]) => unknown)(sample, []);
}

function day(comments?: { count: number; unread: boolean }) {
  return {
    items: [{ comments, dueDate: "2026-12-24", taskId: "t-1" }],
    previous: [],
    upcoming: [],
    weekGoals: [],
  };
}

beforeEach(() => jest.clearAllMocks());

it("SHOULD add a greyed local comment at once AND turn it into the server's with a count of 1", async () => {
  jest
    .mocked(useCases.createOccurrenceCommentUseCase.execute)
    .mockResolvedValue(created);
  const { result } = renderHook(() => useCommentMutations("t-1", "2026-12-24"));

  await act(async () => {
    expect(await result.current.create("hi", me)).toEqual({ ok: true });
  });

  expect(useCases.createOccurrenceCommentUseCase.execute).toHaveBeenCalledWith({
    body: "hi",
    dueDate: "2026-12-24",
    taskId: "t-1",
  });

  const threadCalls = jest
    .mocked(updateCachedFetcherData)
    .mock.calls.filter(([key]) => key.includes("comments"));
  const thread = { items: [] };
  const sending = (
    threadCalls[0][1] as (
      t: unknown,
      k: unknown[],
    ) => { items: { local: string }[] }
  )(thread, []);

  expect(sending.items[0].local).toBe("sending");
  expect(
    (applied("day", day()) as { items: { comments: unknown }[] }).items[0]
      .comments,
  ).toEqual({ count: 1, unread: false });
});

it("SHOULD keep the draft as notSent when the write fails", async () => {
  jest
    .mocked(useCases.createOccurrenceCommentUseCase.execute)
    .mockRejectedValue(new Error("x"));
  const { result } = renderHook(() => useCommentMutations("t-1", "2026-12-24"));

  await act(async () => {
    expect(await result.current.create("hi", me)).toMatchObject({ ok: false });
  });

  const last = jest
    .mocked(updateCachedFetcherData)
    .mock.calls.filter(([key]) => key.includes("comments"))
    .at(-1);
  const next = (
    last?.[1] as (t: unknown, k: unknown[]) => { items: { local: string }[] }
  )({ items: [{ body: "hi", id: "local-1", local: "sending" }] }, []);

  expect(next.items[0].local).toBe("notSent");
  expect(
    jest
      .mocked(updateCachedFetcherData)
      .mock.calls.some(([key]) => key.includes("day")),
  ).toBe(false);
});

it("SHOULD drop the count field when the last comment is deleted", async () => {
  jest
    .mocked(useCases.deleteOccurrenceCommentUseCase.execute)
    .mockResolvedValue(undefined);
  const { result } = renderHook(() => useCommentMutations("t-1", "2026-12-24"));

  await act(async () => result.current.remove("c-1"));

  expect(useCases.deleteOccurrenceCommentUseCase.execute).toHaveBeenCalledWith(
    "c-1",
  );
  expect(
    (
      applied("day", day({ count: 1, unread: false })) as {
        items: { comments?: unknown }[];
      }
    ).items[0].comments,
  ).toBeUndefined();
});

it("SHOULD send the newest createdAt as read, clear the badge AND never move back", async () => {
  jest
    .mocked(useCases.markOccurrenceCommentsReadUseCase.execute)
    .mockResolvedValue(undefined);
  const { result } = renderHook(() => useCommentMutations("t-1", "2026-12-24"));
  const items = [
    { ...created, createdAt: "2026-12-24T09:00:00Z", id: "a" },
    { ...created, createdAt: "2026-12-24T11:00:00Z", id: "b" },
  ];

  await act(async () => result.current.markRead(items));
  await act(async () => result.current.markRead(items.slice(0, 1)));

  expect(
    useCases.markOccurrenceCommentsReadUseCase.execute,
  ).toHaveBeenCalledTimes(1);
  expect(
    useCases.markOccurrenceCommentsReadUseCase.execute,
  ).toHaveBeenCalledWith({
    dueDate: "2026-12-24",
    lastReadAt: "2026-12-24T11:00:00Z",
    taskId: "t-1",
  });
  expect(
    (
      applied("day", day({ count: 2, unread: true })) as {
        items: { comments: unknown }[];
      }
    ).items[0].comments,
  ).toEqual({ count: 2, unread: false });
});

it("SHOULD replace an edited comment keeping its unread flag", async () => {
  jest
    .mocked(useCases.updateOccurrenceCommentUseCase.execute)
    .mockResolvedValue({ ...created, body: "new" });
  const { result } = renderHook(() => useCommentMutations("t-1", "2026-12-24"));

  await act(async () => result.current.edit("c-1", "new"));

  const last = jest
    .mocked(updateCachedFetcherData)
    .mock.calls.filter(([key]) => key.includes("comments"))
    .at(-1);
  const next = (
    last?.[1] as (
      t: unknown,
      k: unknown[],
    ) => { items: { body: string; unread: boolean }[] }
  )({ items: [{ id: "c-1", unread: true }] }, []);

  expect(next.items[0]).toMatchObject({ body: "new", unread: true });
});

it("SHOULD drop the local comment AND hand the refusal back WHEN the API refuses it", async () => {
  const refusal = new RoutineRefused("COMMENT_LIMIT", {});

  jest
    .mocked(useCases.createOccurrenceCommentUseCase.execute)
    .mockRejectedValue(refusal);
  const { result } = renderHook(() => useCommentMutations("t-1", "2026-12-24"));

  await act(async () => {
    expect(await result.current.create("hi", me)).toEqual({
      error: refusal,
      ok: false,
    });
  });

  const last = jest
    .mocked(updateCachedFetcherData)
    .mock.calls.filter(([key]) => key.includes("comments"))
    .at(-1);
  const next = (
    last?.[1] as (t: unknown, k: unknown[]) => { items: unknown[] }
  )({ items: [{ id: "local-1" }] }, []);

  expect(next.items).toEqual([]);
});
