import { act, renderHook } from "@testing-library/react-native";

import { modalNavigation } from "@tests/modalNavigation";

import { useCases } from "@application/useCases";
import { RoutineRefused } from "@domain/entities/errors";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import { useMutation } from "@infrastructure/fetcher";
import invalidateRoutines from "@screens/Routine/hooks/invalidateRoutines";
import useOccurrenceParam from "@screens/Routine/hooks/useOccurrenceParam";
import useRoutineMembers from "@screens/Routine/hooks/useRoutineMembers";

import useMarkByViewModel from "./useMarkByViewModel";

jest.mock("@infrastructure/fetcher");
jest.mock("@screens/Routine/hooks/invalidateRoutines");
jest.mock("@screens/Routine/hooks/useOccurrenceParam");
jest.mock("@screens/Routine/hooks/useRoutineMembers");
jest.mock("@application/useCases", () => ({
  useCases: {
    setRoutineMarkUseCase: { execute: jest.fn(), uniqueName: "set-mark" },
  },
}));

const mutate = jest.fn();

function setup(mutation: Record<string, unknown> = {}) {
  jest.mocked(useOccurrenceParam).mockReturnValue({
    isLoading: false,
    occurrence: {
      dueDate: "2026-12-21",
      task: { name: "Walk the dog" },
      taskId: "t-1",
    },
    params: {},
    ref: {
      owner: { id: "f-1", name: "Family", type: OwnerType.FAMILY },
    },
  } as never);
  jest.mocked(useRoutineMembers).mockReturnValue({
    isLoading: false,
    members: [
      { isSelf: true, name: "Ana", userId: "u-1" },
      { isSelf: false, name: "Marina", userId: "u-2" },
    ],
  });
  jest.mocked(useMutation).mockReturnValue({
    error: null,
    isFetching: false,
    mutate,
    status: "idle",
    ...mutation,
  } as never);

  return renderHook(() => useMarkByViewModel());
}

beforeEach(() => jest.clearAllMocks());

it("SHOULD list the members of the family with you first AND start on you", () => {
  const { result } = setup();

  expect(useRoutineMembers).toHaveBeenCalledWith(OwnerType.FAMILY, "f-1");
  expect(result.current.members.map((member) => member.userId)).toEqual([
    "u-1",
    "u-2",
  ]);
  expect(result.current.members[0].name).toBe("routines.today.you");
  expect(result.current.selected).toBe("u-1");
  expect(result.current.hint).toBe("");
});

it("SHOULD hint who it will read as WHEN another member is chosen AND mark by them", () => {
  const { result } = setup();

  act(() => result.current.onSelect("u-2"));
  expect(result.current.hint).toContain("routines.markBy.hint");

  act(() => result.current.onSubmit());

  expect(mutate).toHaveBeenCalledWith({
    comment: undefined,
    doneById: "u-2",
    dueDate: "2026-12-21",
    taskId: "t-1",
  });
});

it("SHOULD refresh AND close WHEN saved, AND map a refusal", () => {
  setup({ status: "success" });

  expect(invalidateRoutines).toHaveBeenCalled();
  expect(modalNavigation.closeModal).toHaveBeenCalled();

  const refused = setup({ error: new RoutineRefused("MARK_DONE_BY_INVALID") });

  expect(refused.result.current.errorKey).toBe(
    "routines.errors.MARK_DONE_BY_INVALID",
  );
});

it("SHOULD send the mark as done by the chosen person through the use case", async () => {
  setup();
  const fetch = jest.mocked(useMutation).mock.calls[0][0].fetch;

  await fetch({ doneById: "u-2", dueDate: "2026-12-21", taskId: "t-1" });

  expect(useCases.setRoutineMarkUseCase.execute).toHaveBeenCalledWith({
    dueDate: "2026-12-21",
    input: { doneById: "u-2", status: "DONE" },
    taskId: "t-1",
  });
});

it("SHOULD stay empty AND not write WHEN the occurrence is not loaded", () => {
  jest.mocked(useMutation).mockReturnValue({
    error: null,
    isFetching: false,
    mutate,
    status: "idle",
  } as never);
  jest.mocked(useOccurrenceParam).mockReturnValue({
    isLoading: true,
    occurrence: undefined,
    params: {},
    ref: undefined,
  } as never);
  jest
    .mocked(useRoutineMembers)
    .mockReturnValue({ isLoading: false, members: [] });

  const { result } = renderHook(() => useMarkByViewModel());

  expect(useRoutineMembers).toHaveBeenCalledWith(OwnerType.FAMILY, undefined);
  expect(result.current.selected).toBe("");
  expect(result.current.subtitle).toBe("");
  expect(result.current.hint).toBe("");

  act(() => result.current.onSubmit());
  expect(mutate).not.toHaveBeenCalled();
});

it("SHOULD not read the members of a personal routine", () => {
  setup();
  jest.mocked(useOccurrenceParam).mockReturnValue({
    isLoading: false,
    occurrence: { dueDate: "2026-12-21", task: { name: "Run" }, taskId: "t-2" },
    params: {},
    ref: { owner: { id: "u-1", name: "", type: OwnerType.USER } },
  } as never);

  const { result } = renderHook(() => useMarkByViewModel());

  expect(useRoutineMembers).toHaveBeenLastCalledWith(
    OwnerType.FAMILY,
    undefined,
  );
  expect(result.current.subtitle).toContain("routines.markBy.subtitle");
});

it("SHOULD write the optional comment with the mark AND keep the modal open on its refusal (spec 190)", async () => {
  const { result } = setup({
    error: new RoutineRefused("MENTION_NOT_ALLOWED"),
  });

  expect(result.current.commentError).toBe(
    "routines.errors.MENTION_NOT_ALLOWED",
  );
  expect(result.current.errorKey).toBeUndefined();

  act(() => result.current.commentField.onChange("Thanks @{u-2}"));
  act(() => result.current.onSubmit());

  expect(mutate).toHaveBeenLastCalledWith(
    expect.objectContaining({ comment: "Thanks @{u-2}" }),
  );

  const fetch = jest.mocked(useMutation).mock.calls[0][0].fetch;

  await fetch({
    comment: "Thanks",
    doneById: "u-2",
    dueDate: "2026-12-21",
    taskId: "t-1",
  });

  expect(useCases.setRoutineMarkUseCase.execute).toHaveBeenLastCalledWith(
    expect.objectContaining({
      input: {
        comment: { body: "Thanks" },
        doneById: "u-2",
        status: "DONE",
      },
    }),
  );
});
