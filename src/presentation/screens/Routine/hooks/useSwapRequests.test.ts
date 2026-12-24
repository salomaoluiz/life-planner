import { renderHook } from "@testing-library/react-native";

import { useCases } from "@application/useCases";
import { useQuery } from "@infrastructure/fetcher";

import useSwapOptions from "./useSwapOptions";
import useSwapRequests from "./useSwapRequests";
import useTaskTurns from "./useTaskTurns";

jest.mock("@infrastructure/fetcher");
jest.mock("@application/useCases", () => ({
  useCases: {
    getSwapOptionsUseCase: { execute: jest.fn() },
    getSwapRequestsUseCase: { execute: jest.fn() },
    getTaskTurnsUseCase: { execute: jest.fn() },
  },
}));

beforeEach(() => {
  jest.clearAllMocks();
  jest.mocked(useQuery).mockReturnValue({ data: undefined } as never);
});

it("SHOULD key the requests under the routines root AND not poll", async () => {
  renderHook(() => useSwapRequests({ familyId: "f-1" }));

  const options = jest.mocked(useQuery).mock.calls[0][0];

  expect(options.cacheKey).toEqual(["routines", "swap-requests", "f-1"]);
  expect(options.refetchInterval).toBeUndefined();
  await options.fetch();
  expect(useCases.getSwapRequestsUseCase.execute).toHaveBeenCalledWith({
    familyId: "f-1",
  });
});

it("SHOULD read every family WHEN no family is given", () => {
  renderHook(() => useSwapRequests());

  expect(jest.mocked(useQuery).mock.calls[0][0].cacheKey).toEqual([
    "routines",
    "swap-requests",
    "all",
  ]);
});

it("SHOULD read the swap options with staleTime 0 AND only with a family and a person", async () => {
  renderHook(() => useSwapOptions("f-1", "u-2"));

  const options = jest.mocked(useQuery).mock.calls[0][0];

  expect(options).toMatchObject({
    cacheKey: ["routines", "swap-options", "f-1", "u-2"],
    enabled: true,
    staleTime: 0,
  });
  await options.fetch();
  expect(useCases.getSwapOptionsUseCase.execute).toHaveBeenCalledWith({
    familyId: "f-1",
    userId: "u-2",
  });
  renderHook(() => useSwapOptions("f-1", null));
  expect(jest.mocked(useQuery).mock.calls[1][0].enabled).toBe(false);
});

it("SHOULD read the turns of a task over a range", async () => {
  renderHook(() => useTaskTurns("t-1", "2026-12-23", "2026-12-23"));

  const options = jest.mocked(useQuery).mock.calls[0][0];

  expect(options).toMatchObject({
    cacheKey: ["routines", "turns", "t-1", "2026-12-23", "2026-12-23"],
    enabled: true,
  });
  await options.fetch();
  expect(useCases.getTaskTurnsUseCase.execute).toHaveBeenCalledWith({
    from: "2026-12-23",
    taskId: "t-1",
    to: "2026-12-23",
  });
  renderHook(() => useTaskTurns(undefined));
  expect(jest.mocked(useQuery).mock.calls[1][0].enabled).toBe(false);
});
