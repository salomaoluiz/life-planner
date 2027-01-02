import { renderHook } from "@testing-library/react-native";

import { useCases } from "@application/useCases";
import { useQuery } from "@infrastructure/fetcher";

import useRoutinePoints from "./useRoutinePoints";

jest.mock("@infrastructure/fetcher");
jest.mock("@application/useCases", () => ({
  useCases: { getRoutinePointsUseCase: { execute: jest.fn() } },
}));

beforeEach(() => jest.clearAllMocks());

it("SHOULD read the points of the family under its key AND stay off without a family", async () => {
  jest.mocked(useQuery).mockReturnValue({} as never);

  renderHook(() => useRoutinePoints("f-1"));
  renderHook(() => useRoutinePoints(undefined));

  const [withFamily, without] = jest
    .mocked(useQuery)
    .mock.calls.map((call) => call[0]);

  expect(withFamily.cacheKey).toEqual(["routines", "points", "f-1"]);
  expect(withFamily.enabled).toBe(true);
  expect(without.enabled).toBe(false);

  await withFamily.fetch();

  expect(useCases.getRoutinePointsUseCase.execute).toHaveBeenCalledWith("f-1");
});
