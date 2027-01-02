import { act, renderHook } from "@testing-library/react-native";
import { router, useLocalSearchParams, usePathname } from "expo-router";

import { modalNavigation } from "@tests/modalNavigation";

import { RoutineRefused } from "@domain/entities/errors";
import useCommentMutations from "@screens/Routine/hooks/useCommentMutations";
import useIsOnline from "@screens/Routine/hooks/useIsOnline";
import useOccurrenceComments from "@screens/Routine/hooks/useOccurrenceComments";

import useCommentsViewModel from "./useCommentsViewModel";

jest.mock("expo-router", () => ({
  router: { push: jest.fn() },
  useLocalSearchParams: jest.fn(),
  usePathname: jest.fn(),
}));
jest.mock("@application/providers/user", () => ({
  useUser: () => ({ data: { profile: { id: "u-me", name: "Me" } } }),
}));
jest.mock("@screens/Routine/hooks/useCommentMutations");
jest.mock("@screens/Routine/hooks/useIsOnline");
jest.mock("@screens/Routine/hooks/useOccurrenceComments");

const mutations = {
  create: jest.fn(),
  discard: jest.fn(),
  edit: jest.fn(),
  markRead: jest.fn(),
  remove: jest.fn(),
  retry: jest.fn(),
};
const mine = {
  author: { id: "u-me", name: "Me" },
  body: "mine",
  canEdit: true,
  createdAt: "2026-12-24T09:00:00Z",
  id: "c-2",
  mentions: [],
  unread: false,
};
const theirs = {
  author: { id: "u-ana", name: "Ana" },
  body: "hi @{u-me}",
  canEdit: false,
  createdAt: "2026-12-24T08:00:00Z",
  id: "c-1",
  mentions: ["u-me"],
  unread: true,
};
const thread = {
  items: [theirs, mine],
  members: [
    { id: "u-me", name: "Me" },
    { id: "u-ana", name: "Ana" },
  ],
  names: {},
  occurrence: {
    dueDate: "2026-12-24",
    markNote: { at: "2026-12-24T08:12:00Z", text: "note" },
    ownerType: "FAMILY",
    ownerUserId: "u-ana",
    readOnly: false,
    routineName: "House",
    state: "PENDING",
    taskId: "t-1",
    taskName: "Medicine",
    time: "08:00",
  },
};

function setup(
  options: { fetching?: boolean; online?: boolean; thread?: unknown } = {},
) {
  jest
    .mocked(useLocalSearchParams)
    .mockReturnValue({ dueDate: "2026-12-24", taskId: "t-1" });
  jest.mocked(usePathname).mockReturnValue("/routines/today/routines_comments");
  jest.mocked(useIsOnline).mockReturnValue(options.online ?? true);
  jest.mocked(useCommentMutations).mockReturnValue(mutations as never);
  jest.mocked(useOccurrenceComments).mockReturnValue({
    data: "thread" in options ? options.thread : thread,
    error: null,
    isFetching: options.fetching ?? false,
    refetch: jest.fn(),
    status: "success",
  } as never);

  return renderHook(() => useCommentsViewModel());
}

beforeEach(() => {
  jest.clearAllMocks();
  mutations.markRead.mockResolvedValue(undefined);
  mutations.create.mockResolvedValue({ ok: true });
});

it("SHOULD mark the conversation read once WHEN it opens AND chip the unread ones as new", () => {
  const { rerender, result } = setup();

  rerender({});

  expect(mutations.markRead).toHaveBeenCalledTimes(1);
  expect(mutations.markRead).toHaveBeenCalledWith(thread.items);
  expect(result.current.rows.map((row) => row.isNew)).toEqual([true, false]);
});

it("SHOULD wait for the fresh read before marking it read", () => {
  setup({ fetching: true });

  expect(mutations.markRead).not.toHaveBeenCalled();
});

it("SHOULD show the own comment with edit AND not the others", () => {
  const { result } = setup();

  expect(result.current.rows.map((row) => row.canEdit)).toEqual([false, true]);
  expect(result.current.rows[1].authorName).toBe("routines.comments.you");
});

it("SHOULD send the draft, clear it AND keep it off while empty", async () => {
  const { result } = setup();

  expect(result.current.canSend).toBe(false);

  act(() => result.current.setDraft("  hello  "));

  expect(result.current.canSend).toBe(true);

  await act(async () => result.current.onSend());

  expect(mutations.create).toHaveBeenCalledWith("hello", {
    id: "u-me",
    name: "Me",
  });
  expect(result.current.draft).toBe("");
});

it("SHOULD give the draft back with the message WHEN the API refuses it", async () => {
  mutations.create.mockResolvedValue({
    error: new RoutineRefused("COMMENT_LIMIT"),
    ok: false,
  });
  const { result } = setup();

  act(() => result.current.setDraft("hello"));
  await act(async () => result.current.onSend());

  expect(result.current.draft).toBe("hello");
  expect(result.current.composerError).toBe("routines.errors.COMMENT_LIMIT");
});

it("SHOULD not send over 500 characters OR offline", () => {
  const long = setup();

  act(() => long.result.current.setDraft("a".repeat(501)));

  expect(long.result.current.canSend).toBe(false);

  const offline = setup({ online: false });

  act(() => offline.result.current.setDraft("hello"));

  expect(offline.result.current.canSend).toBe(false);
  expect(offline.result.current.offline).toBe(true);
});

it("SHOULD hint the push to the mentioned AND the owner, never to me", () => {
  const { result } = setup();

  act(() => result.current.setDraft("hey @{u-me}"));

  expect(result.current.pushHint).toBe(
    'routines.comments.pushTo {"names":"Ana"}',
  );
});

it("SHOULD have no members AND no push hint on a personal routine", () => {
  const { result } = setup({
    thread: {
      ...thread,
      members: [],
      occurrence: { ...thread.occurrence, ownerType: "USER" },
    },
  });

  expect(result.current.members).toBeUndefined();
  expect(result.current.pushHint).toBe("");
});

it("SHOULD edit: start with the text, save through the mutation AND leave editing", async () => {
  mutations.edit.mockResolvedValue(undefined);
  const { result } = setup();

  act(() => result.current.edit.start("c-2"));

  expect(result.current.edit.editingId).toBe("c-2");
  expect(result.current.edit.draft).toBe("mine");

  act(() => result.current.edit.setDraft("fixed"));
  await act(async () => result.current.edit.save());

  expect(mutations.edit).toHaveBeenCalledWith("c-2", "fixed");
  expect(result.current.edit.editingId).toBeUndefined();
});

it("SHOULD confirm before deleting AND delete on confirm", async () => {
  mutations.remove.mockResolvedValue(undefined);
  const { result } = setup();

  act(() => result.current.remove.ask("c-2"));

  expect(result.current.remove.confirmId).toBe("c-2");

  await act(async () => result.current.remove.confirm());

  expect(mutations.remove).toHaveBeenCalledWith("c-2");
  expect(result.current.remove.confirmId).toBeUndefined();
});

it("SHOULD hide the composer (read only) AND expose the mark note", () => {
  const { result } = setup({
    thread: {
      ...thread,
      occurrence: { ...thread.occurrence, readOnly: true },
    },
  });

  expect(result.current.readOnly).toBe(true);
  expect(result.current.markNote).toEqual({
    by: undefined,
    text: "note",
    when: "2026-12-24T08:12:00Z",
  });
});

it("SHOULD close AND open the task history", () => {
  const { result } = setup();

  act(() => result.current.onHistory());

  expect(modalNavigation.closeModal).toHaveBeenCalled();
  expect(router.push).toHaveBeenCalledWith("/routines/tasks/t-1/history");
});

it("SHOULD be loading without a thread", () => {
  const { result } = setup({ fetching: true, thread: undefined });

  expect(result.current.isLoading).toBe(true);
  expect(result.current.rows).toEqual([]);
});
