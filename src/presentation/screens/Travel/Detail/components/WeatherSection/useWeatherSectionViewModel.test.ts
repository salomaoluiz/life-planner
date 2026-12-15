import { act, renderHook } from "@tests";
import { modalNavigation } from "@tests/modalNavigation";

import { TripStatus } from "@domain/entities/travel/TripEntities";
import { TripWeather } from "@domain/entities/travel/TripWeatherEntities";
import useTripWeather from "@screens/Travel/hooks/useTripWeather";

import { tripFixture, weatherFixture } from "../../../mocks/fixtures";
import useWeatherSectionViewModel from "./useWeatherSectionViewModel";

jest.mock("@screens/Travel/hooks/useTripWeather");
jest.mock("@presentation/i18n", () => ({
  useTranslationLocale: () => ({ getLocale: () => ({ languageTag: "en-US" }) }),
}));
jest.mock("@screens/Travel/models/tripDates", () => ({
  ...jest.requireActual("@screens/Travel/models/tripDates"),
  localToday: () => "2027-04-01",
}));

function query(data?: TripWeather, extra: object = {}) {
  return {
    data,
    error: null,
    isFetching: false,
    refetch: jest.fn(),
    status: "success",
    ...extra,
  } as never;
}
function setup(data?: TripWeather, trip = tripFixture(), extra: object = {}) {
  jest.mocked(useTripWeather).mockReturnValue(query(data, extra));

  return renderHook(() => useWeatherSectionViewModel(trip));
}

beforeEach(() => jest.clearAllMocks());

describe("useWeatherSectionViewModel (spec 158 FR 21)", () => {
  it("SHOULD give one cell per day, the city on the first day of each city AND the selected day", () => {
    const { result } = setup(weatherFixture());

    expect(result.current.cells.map((cell) => cell.date)).toEqual([
      "2027-04-12",
      "2027-04-13",
      "2027-04-14",
    ]);
    // More than one city in the days: EVERY cell says its city.
    expect(result.current.cells.map((cell) => cell.city)).toEqual([
      "Lisbon",
      "Porto",
      "Porto",
    ]);
    expect(result.current.current?.date).toBe("2027-04-12");
    expect(result.current.hidden).toBe(false);
    expect(result.current.summaries[0].city).toBe("Lisbon");
  });

  it("SHOULD leave the city out of the cells WHEN every day is in the same city", () => {
    const base = weatherFixture();
    const { result } = setup({
      ...base,
      days: base.days.map((day) => ({ ...day, destinationId: "d-1" })),
    });

    expect(result.current.cells.map((cell) => cell.city)).toEqual(["", "", ""]);
  });

  it("SHOULD select a day AND open its modal with the forced destination", () => {
    const { result } = setup(weatherFixture());

    act(() => result.current.onSelectDay("2027-04-13"));
    act(() => result.current.onOpenDay());

    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "travel_weather_day",
      {
        date: "2027-04-13",
        destinationId: undefined,
        tripId: "trip-1",
      },
    );
  });

  it("SHOULD offer By itinerary first WHEN the itinerary has cities AND force a destination on selection", () => {
    const { result } = setup(weatherFixture());

    expect(result.current.options.map((option) => option.key)).toEqual([
      "ITINERARY",
      "d-1",
      "d-2",
    ]);
    expect(result.current.value).toBe("ITINERARY");

    act(() => result.current.onSelectCity("d-2"));

    expect(result.current.value).toBe("d-2");
    expect(jest.mocked(useTripWeather)).toHaveBeenCalledWith("trip-1", {
      destinationId: "d-2",
      enabled: true,
    });

    act(() => result.current.onSelectCity("ITINERARY"));

    expect(result.current.value).toBe("ITINERARY");
  });

  it("SHOULD default to the first destination WHEN there is no itinerary city", () => {
    const { result } = setup(weatherFixture({ cityMode: "DESTINATION" }));

    expect(result.current.options.map((option) => option.key)).toEqual([
      "d-1",
      "d-2",
    ]);
    expect(result.current.value).toBe("d-1");
  });

  it("SHOULD flag stale data, the hours, truncation AND the destinations that were not found", () => {
    const base = weatherFixture();
    const { result } = setup({
      ...base,
      destinations: [
        ...base.destinations,
        { countryCode: "PT", geoStatus: "NOT_FOUND", id: "d-3", name: "Vila" },
      ],
      fetchedAt: new Date(Date.now() - 7 * 3_600_000).toISOString(),
      stale: true,
      truncated: true,
    });

    expect(result.current.stale).toBe(true);
    expect(result.current.hours).toBe(7);
    expect(result.current.truncated).toBe(true);
    expect(result.current.missing.map((item) => item.name)).toEqual(["Vila"]);
  });

  it("SHOULD say no city WHEN every day has no city AND open the form on the destinations", () => {
    const base = weatherFixture();
    const { result } = setup({
      ...base,
      days: [{ date: "2027-04-12", kind: "NONE", reason: "NO_CITY" }],
    });

    expect(result.current.noCity).toBe(true);

    act(() => result.current.chooseCity());

    expect(modalNavigation.openModal).toHaveBeenCalledWith("travel_trip_form", {
      focus: "destinations",
      id: "trip-1",
    });
  });

  it("SHOULD be unavailable on an error WITHOUT data AND on the unavailable flag", () => {
    expect(
      setup(undefined, tripFixture(), { error: new Error("x") }).result.current
        .unavailable,
    ).toBe(true);
    expect(
      setup({ ...weatherFixture(), unavailable: true }).result.current
        .unavailable,
    ).toBe(true);
    expect(setup(weatherFixture()).result.current.unavailable).toBe(false);
  });

  it("SHOULD list the cities that have no weather WHEN the others do (one city failed in a trip with several)", () => {
    const base = weatherFixture();
    const { result } = setup({
      ...base,
      days: [
        base.days[0],
        {
          date: "2027-04-13",
          destinationId: "d-2",
          kind: "NONE",
          reason: "UNAVAILABLE",
        },
      ],
      error: "FAILED",
    });

    expect(result.current.failedCities.map((city) => city.name)).toEqual([
      "Porto",
    ]);
    expect(result.current.unavailable).toBe(false);
  });

  it("SHOULD NOT list failed cities WHEN no city has weather (the whole section is unavailable)", () => {
    const base = weatherFixture();
    const { result } = setup({
      ...base,
      days: [
        {
          date: "2027-04-13",
          destinationId: "d-2",
          kind: "NONE",
          reason: "UNAVAILABLE",
        },
      ],
      unavailable: true,
    });

    expect(result.current.failedCities).toEqual([]);
    expect(result.current.unavailable).toBe(true);
  });

  it("SHOULD give the reason of the failure: the one of the API OR FAILED WHEN the request itself failed", () => {
    expect(
      setup({ ...weatherFixture(), error: "CIRCUIT_OPEN", unavailable: true })
        .result.current.error,
    ).toBe("CIRCUIT_OPEN");
    expect(
      setup(undefined, tripFixture(), { error: new Error("x") }).result.current
        .error,
    ).toBe("FAILED");
    expect(setup(weatherFixture()).result.current.error).toBeUndefined();
  });

  it("SHOULD hide the section for a finished, cancelled or ended trip AND for an answer without days", () => {
    expect(
      setup(weatherFixture(), tripFixture({ status: TripStatus.DONE })).result
        .current.hidden,
    ).toBe(true);
    expect(
      setup(weatherFixture(), tripFixture({ endDate: "2027-03-01" })).result
        .current.hidden,
    ).toBe(true);
    expect(setup(weatherFixture({ days: [] })).result.current.hidden).toBe(
      true,
    );
  });

  it("SHOULD show the loading state while the first read runs", () => {
    const { result } = setup(undefined, tripFixture(), { isFetching: true });

    expect(result.current.isLoading).toBe(true);
    expect(result.current.hidden).toBe(false);
  });
});
