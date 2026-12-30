import { act, renderHook } from "@testing-library/react-native";
import { useLocalSearchParams } from "expo-router";

import { modalNavigation } from "@tests/modalNavigation";

import { useCases } from "@application/useCases";
import { RoutineRefused, RoutineStale } from "@domain/entities/errors";
import { useMutation } from "@infrastructure/fetcher";
import invalidateRoutines from "@screens/Routine/hooks/invalidateRoutines";
import useRoutineMembers from "@screens/Routine/hooks/useRoutineMembers";
import useSwapOptions from "@screens/Routine/hooks/useSwapOptions";
import useTaskTurns from "@screens/Routine/hooks/useTaskTurns";

import useSwapRequestViewModel from "./useSwapRequestViewModel";

jest.mock("expo-router", () => ({ useLocalSearchParams: jest.fn() }));
jest.mock("@infrastructure/fetcher");
jest.mock("@screens/Routine/hooks/invalidateRoutines");
jest.mock("@screens/Routine/hooks/useRoutineMembers");
jest.mock("@screens/Routine/hooks/useSwapOptions");
jest.mock("@screens/Routine/hooks/useTaskTurns");
jest.mock("@application/useCases", () => ({
  useCases: {
    createSwapRequestUseCase: { execute: jest.fn(), uniqueName: "create-swap" },
  },
}));

const mutate = jest.fn();
const task = {
  familyId: "f-1",
  id: "t-1",
  name: "Dishes",
  routineId: "r-1",
  routineName: "Kitchen",
  time: { kind: "ANY" },
  weight: 2,
};
const theirs = {
  dueDate: "2999-01-02",
  routineId: "r-1",
  routineName: "Kitchen",
  taskId: "t-2",
  taskName: "Trash",
  time: { kind: "EXACT", time: "20:00" },
  weight: 3,
};

async function lastFetch() {
  const { fetch } = jest
    .mocked(useMutation)
    .mock.calls.at(-1)?.[0] as unknown as {
    fetch: () => Promise<void>;
  };

  await fetch();
}

function setup(
  options: {
    kind?: string;
    mutation?: Record<string, unknown>;
    options?: Record<string, unknown>;
    task?: unknown;
  } = {},
) {
  jest.mocked(useLocalSearchParams).mockReturnValue({
    dueDate: "2999-01-01",
    ...(options.kind ? { kind: options.kind } : {}),
    taskId: "t-1",
  });
  jest.mocked(useTaskTurns).mockReturnValue({
    data: { items: [], task: "task" in options ? options.task : task },
  } as never);
  jest.mocked(useRoutineMembers).mockReturnValue({
    isLoading: false,
    members: [
      { isSelf: true, name: "Ana", userId: "u-1" },
      { isSelf: false, name: "Marina", photoUrl: "p", userId: "u-2" },
      { isSelf: false, name: "Leo", userId: "u-3" },
    ],
  });
  jest.mocked(useSwapOptions).mockReturnValue({
    data: [theirs],
    error: null,
    isFetching: false,
    ...options.options,
  } as never);
  jest.mocked(useMutation).mockReturnValue({
    error: null,
    isFetching: false,
    mutate,
    status: "idle",
    ...options.mutation,
  } as never);

  return renderHook(() => useSwapRequestViewModel());
}

beforeEach(() => jest.clearAllMocks());

it("SHOULD start a pass to the whole family AND send it", async () => {
  const { result } = setup();

  expect(result.current.kind).toBe("PASS");
  expect(result.current.canSend).toBe(true);
  expect(result.current.showOptions).toBe(false);
  expect(result.current.targets).toHaveLength(3);
  expect(result.current.targets[0].disabled).toBe(false);
  expect(result.current.targetHint).toContain("routines.swap.modal.targetPass");
  expect(result.current.summaryTitle).toBe("routines.swap.modal.summary");

  act(() => result.current.onSend());
  expect(mutate).toHaveBeenCalledTimes(1);

  await lastFetch();
  expect(useCases.createSwapRequestUseCase.execute).toHaveBeenCalledWith({
    dueDate: "2999-01-01",
    kind: "PASS",
    message: undefined,
    targetUserId: null,
    taskId: "t-1",
  });
});

it("SHOULD pass to a person WITH a trimmed note", async () => {
  const { result } = setup();

  act(() => result.current.onTargetPick("u-2"));
  act(() => result.current.onMessageChange(`  hi ${"a".repeat(300)}`));

  expect(result.current.message).toHaveLength(200);
  expect(result.current.targetHint).toContain("targetPerson");
  expect(result.current.summaryTitle).toContain("summaryName");
  expect(result.current.sendLabel).toBe("routines.swap.modal.sendPass");

  await lastFetch();
  expect(useCases.createSwapRequestUseCase.execute).toHaveBeenCalledWith(
    expect.objectContaining({
      message: expect.stringMatching(/^hi a+$/),
      targetUserId: "u-2",
    }),
  );
});

it("SHOULD propose a swap WITH the first member, pick one of their occurrences AND send it", async () => {
  const { result } = setup({ kind: "SWAP" });

  expect(result.current.kind).toBe("SWAP");
  expect(result.current.targetId).toBe("u-2");
  expect(result.current.showOptions).toBe(true);
  expect(result.current.targets[0].disabled).toBe(true);
  expect(result.current.canSend).toBe(false);
  expect(result.current.optionRows[0]).toMatchObject({
    key: "t-2.2999-01-02",
    selected: false,
  });
  expect(result.current.targetHint).toContain("targetSwap");

  act(() => result.current.onOptionPick(theirs));
  expect(result.current.optionRows[0].selected).toBe(true);
  expect(result.current.canSend).toBe(true);
  expect(result.current.summaryLines).toHaveLength(3);

  await lastFetch();
  expect(useCases.createSwapRequestUseCase.execute).toHaveBeenCalledWith(
    expect.objectContaining({
      kind: "SWAP",
      swapDueDate: "2999-01-02",
      swapTaskId: "t-2",
      targetUserId: "u-2",
    }),
  );

  act(() => result.current.onTargetPick("u-3"));
  expect(result.current.optionRows[0].selected).toBe(false);
  expect(result.current.canSend).toBe(false);
});

it("SHOULD reset the choice WHEN the kind changes AND treat an unknown kind as a pass", () => {
  const { result } = setup({ kind: "SWAP" });

  act(() => result.current.onOptionPick(theirs));
  act(() => result.current.onKindChange("PASS"));
  expect(result.current.kind).toBe("PASS");
  expect(result.current.title).toBe("routines.swap.modal.titlePass");
  act(() => result.current.onKindChange("SWAP"));
  expect(result.current.title).toBe("routines.swap.modal.titleSwap");
  expect(result.current.optionRows[0].selected).toBe(false);
  act(() => result.current.onKindChange("other"));
  expect(result.current.kind).toBe("PASS");
});

it("SHOULD report the loading, error AND empty state of the options", () => {
  const loading = setup({
    kind: "SWAP",
    options: { data: undefined, isFetching: true },
  });

  expect(loading.result.current.optionsLoading).toBe(true);
  expect(loading.result.current.optionRows).toEqual([]);

  const failed = setup({
    kind: "SWAP",
    options: { data: undefined, error: new Error("x") },
  });

  expect(failed.result.current.optionsError).toBe(true);
});

it("SHOULD refetch AND close WHEN the send succeeds", () => {
  setup({ mutation: { status: "success" } });

  expect(invalidateRoutines).toHaveBeenCalledTimes(1);
  expect(modalNavigation.closeModal).toHaveBeenCalledTimes(1);
});

it("SHOULD explain a stale request, a refusal AND an idle form", () => {
  expect(setup().result.current.errorKey).toBeUndefined();
  expect(
    setup({ mutation: { error: new RoutineStale() } }).result.current.errorKey,
  ).toBe("routines.swap.error.notOpen");
  expect(
    setup({ mutation: { error: new RoutineRefused("MESSAGE_TOO_LONG") } })
      .result.current.errorKey,
  ).toBe("routines.errors.MESSAGE_TOO_LONG");
});

it("SHOULD stay empty AND unsendable WHILE the task has not loaded", () => {
  const { result } = setup({ task: undefined });

  expect(result.current.subtitle).toBe("");
  expect(result.current.expires).toBe("");
  expect(result.current.summaryLines).toEqual([]);
  expect(result.current.canSend).toBe(false);
});

it("SHOULD send no target WHEN there is nobody else in the family", async () => {
  jest.mocked(useLocalSearchParams).mockReturnValue({});
  jest.mocked(useTaskTurns).mockReturnValue({ data: undefined } as never);
  jest.mocked(useRoutineMembers).mockReturnValue({
    isLoading: false,
    members: [{ isSelf: true, name: "Ana", userId: "u-1" }],
  });
  jest.mocked(useSwapOptions).mockReturnValue({} as never);
  jest.mocked(useMutation).mockReturnValue({ mutate } as never);
  const { result } = renderHook(() => useSwapRequestViewModel());

  expect(result.current.optionRows).toEqual([]);
  await lastFetch();
  expect(useCases.createSwapRequestUseCase.execute).toHaveBeenCalledWith(
    expect.objectContaining({ dueDate: "", targetUserId: null, taskId: "" }),
  );
});
