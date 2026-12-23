import { renderHook } from "@testing-library/react-native";

import { useCases } from "@application/useCases";
import { useQuery } from "@infrastructure/fetcher";

import useRoutineDay from "./useRoutineDay";

jest.mock("@infrastructure/fetcher");
jest.mock("@application/useCases", () => ({
  useCases: { getRoutineDayUseCase: { execute: jest.fn() } },
}));

beforeEach(() => {
  jest.clearAllMocks();
  jest.mocked(useQuery).mockReturnValue({} as never);
});

it("SHOULD key the query by date AND owner AND read the day through the use case", async () => {
  renderHook(() => useRoutineDay({ date: "2026-12-22", ownerId: "o-1" }));

  const call = jest.mocked(useQuery).mock.calls[0][0];

  expect(call.cacheKey).toEqual(["routines", "day", "2026-12-22", "o-1"]);

  await call.fetch();

  expect(useCases.getRoutineDayUseCase.execute).toHaveBeenCalledWith({
    date: "2026-12-22",
    ownerId: "o-1",
  });
});

it("SHOULD default to today AND to every owner, AND pass enabled", () => {
  renderHook(() => useRoutineDay({ enabled: false }));

  const call = jest.mocked(useQuery).mock.calls[0][0];

  expect(call.cacheKey).toEqual(["routines", "day", "today", "all"]);
  expect(call.enabled).toBe(false);
});

it("SHOULD be invalidated with the rest of the routines (a mark write)", () => {
  // `invalidateRoutines` invalidates the routines root, which holds the day keys.
  renderHook(() => useRoutineDay({}));

  expect(jest.mocked(useQuery).mock.calls[0][0].cacheKey[0]).toBe("routines");
});
