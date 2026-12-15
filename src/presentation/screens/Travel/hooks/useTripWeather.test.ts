import { renderHook } from "@tests";

import { travelKeys } from "@application/queryKeys/travelKeys";
import { useCases } from "@application/useCases";
import { useQuery } from "@infrastructure/fetcher";
import UseQueryFixture from "@infrastructure/fetcher/mocks/useQuery.fixture";

import useTripWeather, { WEATHER_STALE_MS } from "./useTripWeather";

jest.mock("@infrastructure/fetcher");
jest.mock("@application/useCases", () => ({
  useCases: { getTripWeatherUseCase: { execute: jest.fn() } },
}));

beforeEach(() => {
  jest.clearAllMocks();
  jest.mocked(useQuery).mockReturnValue(new UseQueryFixture().build() as never);
});

describe("useTripWeather (spec 158)", () => {
  it("SHOULD read the weather of the trip with the key of the destination AND 30 minutes of freshness", async () => {
    renderHook(() => useTripWeather("t1", { destinationId: "d1" }));

    const options = jest.mocked(useQuery).mock.calls[0][0];

    expect(options.cacheKey).toEqual(travelKeys.weather("t1", "d1"));
    expect(options.enabled).toBe(true);
    expect(options.staleTime).toBe(WEATHER_STALE_MS);

    await options.fetch();

    expect(useCases.getTripWeatherUseCase.execute).toHaveBeenCalledWith({
      destinationId: "d1",
      id: "t1",
    });
  });

  it("SHOULD be switched off WHEN disabled", () => {
    renderHook(() => useTripWeather("t1", { enabled: false }));

    expect(jest.mocked(useQuery).mock.calls[0][0].enabled).toBe(false);
  });
});
