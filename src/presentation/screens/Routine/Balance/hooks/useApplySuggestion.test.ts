import { act, renderHook } from "@testing-library/react-native";

import { useCases } from "@application/useCases";
import { RoutineStale } from "@domain/entities/errors";
import invalidateRoutines from "@screens/Routine/hooks/invalidateRoutines";

import { SuggestionUI } from "../models/BalanceUIModel";
import useApplySuggestion from "./useApplySuggestion";

jest.mock("@screens/Routine/hooks/invalidateRoutines", () => jest.fn());
jest.mock("@presentation/i18n", () => ({
  useTranslation: () => ({
    t: (key: string, params?: Record<string, string>) =>
      params ? `${key}:${Object.values(params).join(",")}` : key,
  }),
}));
jest.mock("@application/useCases", () => ({
  useCases: { updateRoutineTaskUseCase: { execute: jest.fn() } },
}));

const suggestion: SuggestionUI = {
  a11y: "apply",
  diff: "16 → 9",
  from: "You",
  fromUserId: "u-1",
  meta: "",
  metaShort: "",
  points: 4,
  task: "Bathroom",
  taskId: "t-1",
  to: "Pedro",
  toUserId: "u-3",
};
function deferred() {
  const gate: { release: () => void } = { release: () => undefined };
  const promise = new Promise<never>((resolve) => {
    gate.release = function open() {
      resolve({} as never);
    };
  });

  return { promise, release: () => gate.release() };
}

const execute = jest.mocked(useCases.updateRoutineTaskUseCase.execute);

beforeEach(() => {
  jest.clearAllMocks();
  execute.mockResolvedValue({} as never);
});

it("SHOULD send the new assignee guarded by the old one, refresh AND announce it with an undo", async () => {
  const { result } = renderHook(() => useApplySuggestion());

  await act(async () => result.current.apply(suggestion));

  expect(execute).toHaveBeenCalledWith({
    assigneeIds: ["u-3"],
    expectedAssigneeIds: ["u-1"],
    id: "t-1",
  });
  expect(invalidateRoutines).toHaveBeenCalled();
  expect(result.current.toast?.message).toBe(
    "routines.balance.applied:Pedro,Bathroom",
  );
  expect(result.current.toast?.undo).toBeDefined();
});

it("SHOULD undo with the reverse guard AND clear the toast", async () => {
  const { result } = renderHook(() => useApplySuggestion());

  await act(async () => result.current.apply(suggestion));
  await act(async () => result.current.toast?.undo?.());

  expect(execute).toHaveBeenLastCalledWith({
    assigneeIds: ["u-1"],
    expectedAssigneeIds: ["u-3"],
    id: "t-1",
  });
  expect(result.current.toast).toBeNull();
});

it("SHOULD refetch AND say the task changed on a stale suggestion, with no undo", async () => {
  execute.mockRejectedValue(new RoutineStale());
  const { result } = renderHook(() => useApplySuggestion());

  await act(async () => result.current.apply(suggestion));

  expect(invalidateRoutines).toHaveBeenCalled();
  expect(result.current.toast).toMatchObject({
    message: "routines.balance.stale",
  });
  expect(result.current.toast?.undo).toBeUndefined();
});

it("SHOULD say the second stale case the same way WHEN the undo is stale", async () => {
  const { result } = renderHook(() => useApplySuggestion());

  await act(async () => result.current.apply(suggestion));
  execute.mockRejectedValue(new RoutineStale());
  await act(async () => result.current.toast?.undo?.());

  expect(result.current.toast?.message).toBe("routines.balance.stale");
});

it("SHOULD show the generic error for any other failure", async () => {
  execute.mockRejectedValue(new Error("x"));
  const { result } = renderHook(() => useApplySuggestion());

  await act(async () => result.current.apply(suggestion));

  expect(result.current.toast?.message).toBe("routines.today.toastError");
});

it("SHOULD dismiss the toast", async () => {
  const { result } = renderHook(() => useApplySuggestion());

  await act(async () => result.current.apply(suggestion));
  act(() => result.current.dismissToast());

  expect(result.current.toast).toBeNull();
});

it("SHOULD ignore a second apply WHILE the first one is still writing", async () => {
  const gate = deferred();

  execute.mockReturnValue(gate.promise);

  const { result } = renderHook(() => useApplySuggestion());
  let first: Promise<void> = Promise.resolve();

  act(() => {
    first = result.current.apply(suggestion);
  });
  expect(result.current.busy).toBe(true);

  await act(async () => result.current.apply(suggestion));
  expect(execute).toHaveBeenCalledTimes(1);

  await act(async () => {
    gate.release();
    await first;
  });
  expect(result.current.busy).toBe(false);
});
