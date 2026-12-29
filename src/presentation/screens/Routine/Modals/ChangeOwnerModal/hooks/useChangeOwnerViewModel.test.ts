import { act, renderHook } from "@testing-library/react-native";
import { useLocalSearchParams } from "expo-router";

import { modalNavigation } from "@tests/modalNavigation";

import { useCases } from "@application/useCases";
import { RoutineRefused, RoutineStale } from "@domain/entities/errors";
import { useMutation } from "@infrastructure/fetcher";
import invalidateRoutines from "@screens/Routine/hooks/invalidateRoutines";
import useRoutineBalance from "@screens/Routine/hooks/useRoutineBalance";
import useRoutineMembers from "@screens/Routine/hooks/useRoutineMembers";
import useTaskTurns from "@screens/Routine/hooks/useTaskTurns";

import useChangeOwnerViewModel from "./useChangeOwnerViewModel";

jest.mock("expo-router", () => ({ useLocalSearchParams: jest.fn() }));
jest.mock("@infrastructure/fetcher");
jest.mock("@screens/Routine/hooks/invalidateRoutines");
jest.mock("@screens/Routine/hooks/useRoutineBalance");
jest.mock("@screens/Routine/hooks/useRoutineMembers");
jest.mock("@screens/Routine/hooks/useTaskTurns");
jest.mock("@application/useCases", () => ({
  useCases: {
    setOccurrenceOwnerUseCase: { execute: jest.fn(), uniqueName: "set-owner" },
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
const override = {
  changedAt: "",
  changedById: null,
  dueDate: "2999-01-01",
  previousUserId: "u-1",
  reason: null,
  source: "DIRECT",
  taskId: "t-1",
  userId: "u-2",
};
const rows = [
  { dueDate: "2999-01-01", override: null, ownerUserId: "u-1" },
  { dueDate: "2999-01-02", override: null, ownerUserId: "u-2" },
  { dueDate: "2999-01-03", override: null, ownerUserId: "gone" },
];

async function lastFetch() {
  const { fetch } = jest
    .mocked(useMutation)
    .mock.calls.at(-1)?.[0] as unknown as {
    fetch: () => Promise<void>;
  };

  await fetch();
}

function setup(options: {
  data?: unknown;
  dueDate?: string;
  mutation?: Record<string, unknown>;
}) {
  jest.mocked(useLocalSearchParams).mockReturnValue({
    dueDate: options.dueDate ?? "2999-01-01",
    taskId: "t-1",
  });
  jest.mocked(useTaskTurns).mockReturnValue({
    data: "data" in options ? options.data : { items: rows, task },
  } as never);
  jest.mocked(useRoutineMembers).mockReturnValue({
    isLoading: false,
    members: [
      { isSelf: true, name: "Ana", photoUrl: "p", userId: "u-1" },
      { isSelf: false, name: "Marina", userId: "u-2" },
    ],
  });
  jest.mocked(useRoutineBalance).mockReturnValue({
    data: {
      members: [
        { planned: 4, userId: "u-1" },
        { planned: 6, userId: "u-2" },
      ],
    },
  } as never);
  jest.mocked(useMutation).mockReturnValue({
    error: null,
    isFetching: false,
    mutate,
    status: "idle",
    ...options.mutation,
  } as never);

  return renderHook(() => useChangeOwnerViewModel());
}

beforeEach(() => jest.clearAllMocks());

it("SHOULD list the members with the load of the others AND start on the current owner", () => {
  const { result } = setup({});

  expect(result.current.members.map((member) => member.name)).toEqual([
    "routines.today.you",
    "Marina",
  ]);
  expect(result.current.members[0]).toMatchObject({
    isCurrent: true,
    load: undefined,
    selected: true,
    sub: "routines.swap.change.byRotation",
  });
  expect(result.current.members[1].load).toContain("routines.swap.change.load");
  expect(result.current.canSubmit).toBe(false);
  expect(result.current.submitLabel).toContain("routines.swap.change.submit");
  expect(result.current.subtitle).toContain("routines.swap.change.subtitle");
  expect(result.current.lines).toHaveLength(4);
});

it("SHOULD pick another member, count the reason AND write the change", async () => {
  const { result } = setup({});

  act(() => result.current.onPick("u-2"));
  act(() => result.current.onReasonChange("a".repeat(300)));

  expect(result.current.canSubmit).toBe(true);
  expect(result.current.reason).toHaveLength(200);

  act(() => result.current.onSubmit());
  expect(mutate).toHaveBeenCalledTimes(1);

  await lastFetch();
  expect(useCases.setOccurrenceOwnerUseCase.execute).toHaveBeenCalledWith({
    dueDate: "2999-01-01",
    reason: "a".repeat(200),
    taskId: "t-1",
    userId: "u-2",
  });
});

it("SHOULD send no reason WHEN it is blank AND offer to go back to the computed owner", async () => {
  const withOverride = [
    { ...rows[0], override, ownerUserId: "u-2" },
    ...rows.slice(1),
  ];
  const { result } = setup({ data: { items: withOverride, task } });

  expect(result.current.submitLabel).toContain("routines.swap.change.submit");
  act(() => result.current.onReasonChange("   "));
  act(() => result.current.onPick("u-1"));
  expect(result.current.submitLabel).toContain("routines.swap.change.back");

  await lastFetch();
  expect(useCases.setOccurrenceOwnerUseCase.execute).toHaveBeenCalledWith({
    dueDate: "2999-01-01",
    reason: undefined,
    taskId: "t-1",
    userId: "u-1",
  });
});

it("SHOULD refetch AND close WHEN the write succeeds", () => {
  setup({ mutation: { status: "success" } });

  expect(invalidateRoutines).toHaveBeenCalledTimes(1);
  expect(modalNavigation.closeModal).toHaveBeenCalledTimes(1);
});

it("SHOULD explain a stale date AND a refusal", () => {
  expect(
    setup({ mutation: { error: new RoutineStale() } }).result.current.errorKey,
  ).toBe("routines.swap.error.notOpen");
  expect(
    setup({ mutation: { error: new RoutineRefused("OWNER_NOT_MEMBER") } })
      .result.current.errorKey,
  ).toBe("routines.errors.OWNER_NOT_MEMBER");
});

it("SHOULD stay empty WHEN the turns have not loaded, the task has no weight or the date is unknown", () => {
  const empty = setup({ data: undefined, dueDate: "" });

  expect(empty.result.current.lines).toEqual([]);
  expect(empty.result.current.subtitle).toBe("");
  expect(empty.result.current.canSubmit).toBe(false);

  const noWeight = setup({
    data: { items: rows, task: { ...task, weight: 0 } },
  });

  expect(noWeight.result.current.members[1].load).toBeUndefined();

  const lastDay = setup({ dueDate: "2999-01-03" });

  expect(lastDay.result.current.lines).toHaveLength(3);
  expect(lastDay.result.current.members[0].name).toBe("routines.today.you");
});
