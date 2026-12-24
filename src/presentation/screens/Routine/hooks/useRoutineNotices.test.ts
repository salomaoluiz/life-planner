import { renderHook } from "@testing-library/react-native";

import { useCases } from "@application/useCases";
import { useQuery } from "@infrastructure/fetcher";

import useRoutineNotices from "./useRoutineNotices";

jest.mock("@infrastructure/fetcher", () => ({ useQuery: jest.fn() }));
jest.mock("@application/useCases", () => ({
  useCases: { getRoutineNoticesUseCase: { execute: jest.fn() } },
}));

beforeEach(() => jest.clearAllMocks());

it("SHOULD read the notices of the routine under its key", async () => {
  jest.mocked(useQuery).mockReturnValue({ data: undefined } as never);

  renderHook(() => useRoutineNotices("r-1"));
  const options = jest.mocked(useQuery).mock.calls[0][0];

  expect(options.cacheKey).toEqual(["routines", "notices", "r-1"]);
  expect(options.enabled).toBe(true);
  await options.fetch();
  expect(useCases.getRoutineNoticesUseCase.execute).toHaveBeenCalledWith("r-1");
});

it("SHOULD NOT read WHEN there is no routine id", () => {
  jest.mocked(useQuery).mockReturnValue({ data: undefined } as never);

  renderHook(() => useRoutineNotices());

  expect(jest.mocked(useQuery).mock.calls[0][0].enabled).toBe(false);
});
