import { renderHook } from "@tests";

import { routineKeys } from "@application/queryKeys/routineKeys";
import { useCases } from "@application/useCases";
import { useQuery } from "@infrastructure/fetcher";
import UseQueryFixture from "@infrastructure/fetcher/mocks/useQuery.fixture";

import useRoutineQuery from "./useRoutineQuery";

jest.mock("@infrastructure/fetcher");
jest.mock("@application/useCases", () => ({
  useCases: { getRoutineUseCase: { execute: jest.fn() } },
}));

const query = new UseQueryFixture<unknown>();

beforeEach(() => {
  jest.clearAllMocks();
  query.reset();
  jest.mocked(useQuery).mockImplementation((() => query.build()) as never);
});

it("SHOULD read the routine under its detail key", async () => {
  jest
    .mocked(useCases.getRoutineUseCase.execute)
    .mockResolvedValue("detail" as never);
  renderHook(() => useRoutineQuery("r-1"));

  const options = jest.mocked(useQuery).mock.calls[0][0];

  expect(options.cacheKey).toEqual(routineKeys.detail("r-1"));
  expect(options.enabled).toBe(true);
  await expect(options.fetch()).resolves.toBe("detail");
  expect(useCases.getRoutineUseCase.execute).toHaveBeenCalledWith("r-1");
});

it("SHOULD not read anything WITHOUT an id", () => {
  renderHook(() => useRoutineQuery(undefined));

  expect(useQuery).toHaveBeenCalledWith(
    expect.objectContaining({ enabled: false }),
  );
});
