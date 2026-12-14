import { useLocalSearchParams } from "expo-router";

import { act, renderHook } from "@tests";
import { modalNavigation } from "@tests/modalNavigation";

import { useQuery } from "@infrastructure/fetcher";
import UseQueryFixture from "@infrastructure/fetcher/mocks/useQuery.fixture";
import useTripWeather from "@screens/Travel/hooks/useTripWeather";

import { tripFixture, weatherFixture } from "../../../mocks/fixtures";
import useTripWeatherDayViewModel from "./useTripWeatherDayViewModel";

jest.mock("expo-router", () => ({ useLocalSearchParams: jest.fn() }));
jest.mock("@infrastructure/fetcher");
jest.mock("@screens/Travel/hooks/useTripWeather");
jest.mock("@application/useCases", () => ({
  useCases: { getTripUseCase: { execute: jest.fn() } },
}));
jest.mock("@presentation/i18n", () => ({
  useTranslationLocale: () => ({ getLocale: () => ({ languageTag: "en-US" }) }),
}));

const trip = new UseQueryFixture<unknown>();

function setup(params: Record<string, string> = {}, data = weatherFixture()) {
  jest.mocked(useLocalSearchParams).mockReturnValue({
    date: "2027-04-13",
    tripId: "trip-1",
    ...params,
  });
  jest.mocked(useQuery).mockReturnValue(trip.build() as never);
  jest.mocked(useTripWeather).mockReturnValue({
    data,
    error: null,
    isFetching: false,
    refetch: jest.fn(),
    status: "success",
  } as never);

  return renderHook(() => useTripWeatherDayViewModel());
}

beforeEach(() => {
  jest.clearAllMocks();
  trip.reset().withData(tripFixture({ startDate: "2027-04-11" }));
});

describe("useTripWeatherDayViewModel (spec 158 FR 22)", () => {
  it("SHOULD give the day of the date with the city, the label AND the day of the trip", () => {
    const { result } = setup();

    expect(result.current.day?.date).toBe("2027-04-13");
    expect(result.current.city).toBe("Porto");
    expect(result.current.dayLabel).toContain("Apr");
    expect(result.current.dayNumber).toBe(3);
    expect(result.current.hasPrevious).toBe(true);
    expect(result.current.hasNext).toBe(true);
    expect(jest.mocked(useTripWeather)).toHaveBeenCalledWith("trip-1", {
      destinationId: undefined,
    });
  });

  it("SHOULD move to the previous and the next day AND stop at the ends", () => {
    const { result } = setup({ date: "2027-04-12" });

    expect(result.current.hasPrevious).toBe(false);

    act(() => result.current.onPrevious());
    expect(result.current.day?.date).toBe("2027-04-12");

    act(() => result.current.onNext());
    act(() => result.current.onNext());
    expect(result.current.day?.date).toBe("2027-04-14");
    expect(result.current.hasNext).toBe(false);

    act(() => result.current.onNext());
    expect(result.current.day?.date).toBe("2027-04-14");
  });

  it("SHOULD read the forced destination of the section AND close the modal", () => {
    const { result } = setup({ destinationId: "d-2" });

    expect(jest.mocked(useTripWeather)).toHaveBeenCalledWith("trip-1", {
      destinationId: "d-2",
    });

    act(() => result.current.onClose());

    expect(modalNavigation.closeModal).toHaveBeenCalled();
  });

  it("SHOULD have no day for an unknown date", () => {
    const { result } = setup({ date: "2030-01-01" });

    expect(result.current.day).toBeUndefined();
    expect(result.current.hasNext).toBe(false);
  });
});
