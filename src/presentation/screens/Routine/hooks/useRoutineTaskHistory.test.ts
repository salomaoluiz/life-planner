import { renderHook } from "@testing-library/react-native";

import { useCases } from "@application/useCases";
import { useQuery } from "@infrastructure/fetcher";

import useRoutineTaskHistory from "./useRoutineTaskHistory";

jest.mock("@infrastructure/fetcher");
jest.mock("@application/useCases", () => ({
  useCases: { getRoutineTaskHistoryUseCase: { execute: jest.fn() } },
}));

beforeEach(() => {
  jest.clearAllMocks();
  jest.mocked(useQuery).mockReturnValue({} as never);
});

it("SHOULD key the query by task, month AND period AND read through the use case", async () => {
  renderHook(() =>
    useRoutineTaskHistory({ month: "2026-11", period: "90D", taskId: "t-1" }),
  );

  const call = jest.mocked(useQuery).mock.calls[0][0];

  expect(call.cacheKey).toEqual([
    "routines",
    "task-history",
    "t-1",
    "2026-11",
    "90D",
  ]);

  await call.fetch();

  expect(useCases.getRoutineTaskHistoryUseCase.execute).toHaveBeenCalledWith({
    month: "2026-11",
    period: "90D",
    taskId: "t-1",
  });
});

it("SHOULD use the current month key AND pass the enabled flag", () => {
  renderHook(() =>
    useRoutineTaskHistory({ enabled: false, period: "30D", taskId: "t-1" }),
  );

  const call = jest.mocked(useQuery).mock.calls[0][0];

  expect(call.cacheKey).toEqual([
    "routines",
    "task-history",
    "t-1",
    "current",
    "30D",
  ]);
  expect(call.enabled).toBe(false);
});
