import { renderHook } from "@tests";

import { travelKeys } from "@application/queryKeys/travelKeys";
import { useCases } from "@application/useCases";
import { useQuery } from "@infrastructure/fetcher";
import UseQueryFixture from "@infrastructure/fetcher/mocks/useQuery.fixture";

import useTravelMode, { NO_TRIPS } from "./useTravelMode";

jest.mock("@infrastructure/fetcher");
jest.mock("@application/useCases", () => ({
  useCases: {
    getTravelModeUseCase: { execute: jest.fn(), uniqueName: "mode" },
  },
}));

const query = new UseQueryFixture<unknown>();

function setup(enabled?: boolean) {
  query.reset();
  jest.mocked(useQuery).mockImplementation((() => query.build()) as never);

  return renderHook(() => useTravelMode(enabled));
}

beforeEach(() => jest.clearAllMocks());

describe("useTravelMode (spec 145 FR 4)", () => {
  it("SHOULD read the travel mode under its own key AND be enabled by default", () => {
    setup();

    expect(useQuery).toHaveBeenCalledWith(
      expect.objectContaining({
        cacheKey: travelKeys.travelMode(),
        enabled: true,
      }),
    );
  });

  it("SHOULD not read it WHEN the caller turns it off (an edit form)", () => {
    setup(false);

    expect(useQuery).toHaveBeenCalledWith(
      expect.objectContaining({ enabled: false }),
    );
  });

  it("SHOULD answer what the use case answers", async () => {
    const mode = { defaultTripId: "t1", trips: [], walletAccountIds: [] };
    jest.mocked(useCases.getTravelModeUseCase.execute).mockResolvedValue(mode);
    setup();

    const { fetch } = jest.mocked(useQuery).mock.calls[0][0];

    await expect(fetch()).resolves.toBe(mode);
  });

  it("SHOULD drop a trip without dates (an idea) from the travel mode trips (spec 164 FR 23)", async () => {
    const trip = {
      color: "#4F5BD5",
      currency: null,
      endDate: "2027-04-26",
      icon: "airplane",
      id: "t1",
      name: "Portugal",
      startDate: "2027-04-12",
    };
    const idea = {
      ...trip,
      endDate: null,
      id: "idea-1",
      startDate: null,
    };
    jest.mocked(useCases.getTravelModeUseCase.execute).mockResolvedValue({
      defaultTripId: "t1",
      trips: [trip, idea],
      walletAccountIds: [],
    } as never);
    setup();

    const { fetch } = jest.mocked(useQuery).mock.calls[0][0];

    await expect(fetch()).resolves.toEqual({
      defaultTripId: "t1",
      trips: [trip],
      walletAccountIds: [],
    });
  });

  it("SHOULD read as no trips WHEN the read fails, never break the screen it decorates", async () => {
    jest
      .mocked(useCases.getTravelModeUseCase.execute)
      .mockRejectedValue(new Error("boom"));
    setup();

    const { fetch } = jest.mocked(useQuery).mock.calls[0][0];

    await expect(fetch()).resolves.toBe(NO_TRIPS);
  });
});
