import { renderHook } from "@testing-library/react-native";

import { useCases } from "@application/useCases";
import { useQuery } from "@infrastructure/fetcher";

import useRoutineWeek from "./useRoutineWeek";

jest.mock("@infrastructure/fetcher");
jest.mock("@application/useCases", () => ({
  useCases: { getRoutineWeekUseCase: { execute: jest.fn() } },
}));

beforeEach(() => {
  jest.clearAllMocks();
  jest.mocked(useQuery).mockReturnValue({} as never);
});

it("SHOULD key the query by week AND owner AND read the week through the use case", async () => {
  renderHook(() => useRoutineWeek({ ownerId: "o-1", week: "2026-12-21" }));

  const call = jest.mocked(useQuery).mock.calls[0][0];

  expect(call.cacheKey).toEqual(["routines", "week", "2026-12-21", "o-1"]);

  await call.fetch();

  expect(useCases.getRoutineWeekUseCase.execute).toHaveBeenCalledWith({
    ownerId: "o-1",
    week: "2026-12-21",
  });
});

it("SHOULD default to the current week AND to every owner", () => {
  renderHook(() => useRoutineWeek({}));

  expect(jest.mocked(useQuery).mock.calls[0][0].cacheKey).toEqual([
    "routines",
    "week",
    "current",
    "all",
  ]);
});
