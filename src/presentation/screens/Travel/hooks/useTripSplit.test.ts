import { renderHook } from "@tests";

import { useCases } from "@application/useCases";
import { useQuery } from "@infrastructure/fetcher";
import UseQueryFixture from "@infrastructure/fetcher/mocks/useQuery.fixture";

import useTripSplit from "./useTripSplit";

jest.mock("@infrastructure/fetcher");
jest.mock("@application/useCases", () => ({
  useCases: { getTripSplitUseCase: { execute: jest.fn() } },
}));

it("SHOULD read the split of the trip under its key", async () => {
  jest
    .mocked(useQuery)
    .mockReturnValue(new UseQueryFixture<unknown>().build() as never);
  renderHook(() => useTripSplit("trip-1"));

  const options = jest.mocked(useQuery).mock.calls[0][0];

  expect(options.cacheKey).toEqual(["travel", "split", "trip", "trip-1"]);

  await options.fetch();

  expect(useCases.getTripSplitUseCase.execute).toHaveBeenCalledWith({
    id: "trip-1",
  });
});
