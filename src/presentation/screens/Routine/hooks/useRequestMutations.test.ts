import { act, renderHook } from "@testing-library/react-native";

import { useCases } from "@application/useCases";
import { RoutineStale } from "@domain/entities/errors";

import useRequestMutations from "./useRequestMutations";

jest.mock("@screens/Routine/hooks/invalidateRoutines", () => jest.fn());
jest.mock("@application/useCases", () => ({
  useCases: {
    acceptSwapRequestUseCase: { execute: jest.fn() },
    cancelSwapRequestUseCase: { execute: jest.fn() },
    refuseSwapRequestUseCase: { execute: jest.fn() },
    setOccurrenceOwnerUseCase: { execute: jest.fn() },
  },
}));

const notify = jest.fn();
const request = { id: "q-1" } as never;

beforeEach(() => jest.clearAllMocks());

it("SHOULD turn the card into an accepted result AND undo it with a change back to the previous owner", async () => {
  jest.mocked(useCases.acceptSwapRequestUseCase.execute).mockResolvedValue({
    item: request,
    overrides: [
      {
        dueDate: "2026-12-25",
        previousUserId: "u-2",
        taskId: "t-1",
      },
    ],
  } as never);
  const { result } = renderHook(() => useRequestMutations(notify));

  await act(async () => result.current.accept(request));
  expect(result.current.results["q-1"]).toMatchObject({ kind: "accepted" });

  await act(async () => result.current.undo("q-1"));
  expect(useCases.setOccurrenceOwnerUseCase.execute).toHaveBeenCalledWith({
    dueDate: "2026-12-25",
    taskId: "t-1",
    userId: "u-2",
  });
  expect(result.current.results["q-1"]).toBeUndefined();
});

it("SHOULD turn the card into a refused result AND drop it on Back", async () => {
  const { result } = renderHook(() => useRequestMutations(notify));

  await act(async () => result.current.refuse(request));
  expect(result.current.results["q-1"]).toMatchObject({ kind: "refused" });

  await act(async () => result.current.back("q-1"));
  expect(result.current.results["q-1"]).toBeUndefined();
});

it("SHOULD toast that the request is no longer open WHEN the API answers 409", async () => {
  jest
    .mocked(useCases.acceptSwapRequestUseCase.execute)
    .mockRejectedValue(new RoutineStale());
  const { result } = renderHook(() => useRequestMutations(notify));

  await act(async () => result.current.accept(request));

  expect(notify).toHaveBeenCalledWith("routines.swap.error.notOpen");
  expect(result.current.results["q-1"]).toBeUndefined();
});

it("SHOULD cancel a request AND say so", async () => {
  const { result } = renderHook(() => useRequestMutations(notify));

  await act(async () => result.current.cancel("q-1"));

  expect(useCases.cancelSwapRequestUseCase.execute).toHaveBeenCalledWith("q-1");
  expect(notify).toHaveBeenCalledWith("routines.swap.cancelled");
});

it("SHOULD skip an override WITHOUT a previous owner AND undo nothing for an unknown card", async () => {
  jest.mocked(useCases.acceptSwapRequestUseCase.execute).mockResolvedValue({
    item: request,
    overrides: [{ dueDate: "2026-12-25", previousUserId: null, taskId: "t-1" }],
  } as never);
  const { result } = renderHook(() => useRequestMutations(notify));

  await act(async () => result.current.accept(request));
  expect(result.current.results["q-1"]).toMatchObject({ back: [] });

  await act(async () => result.current.undo("q-1"));
  await act(async () => result.current.undo("unknown"));
  expect(useCases.setOccurrenceOwnerUseCase.execute).not.toHaveBeenCalled();
});

it("SHOULD toast the translated error WHEN a refuse or a cancel fails with another error", async () => {
  jest
    .mocked(useCases.refuseSwapRequestUseCase.execute)
    .mockRejectedValue(new Error("boom"));
  jest
    .mocked(useCases.cancelSwapRequestUseCase.execute)
    .mockRejectedValue(new RoutineStale());
  const { result } = renderHook(() => useRequestMutations(notify));

  await act(async () => result.current.refuse(request));
  expect(notify).toHaveBeenCalledTimes(1);
  expect(notify).not.toHaveBeenCalledWith("routines.swap.error.notOpen");
  expect(result.current.results["q-1"]).toBeUndefined();

  await act(async () => result.current.cancel("q-1"));
  expect(notify).toHaveBeenLastCalledWith("routines.swap.error.notOpen");
  expect(result.current.busy).toBeNull();
});
