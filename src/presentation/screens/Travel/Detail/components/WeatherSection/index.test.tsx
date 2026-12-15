import { fireEvent, render, screen } from "@tests";

import { tripFixture, weatherFixture } from "../../../mocks/fixtures";
import travelTestIds from "../../../testIds";
import WeatherSection from "./";
import useWeatherSectionViewModel from "./useWeatherSectionViewModel";

jest.mock("./useWeatherSectionViewModel");
jest.mock(
  "react-native-safe-area-context",
  () => jest.requireActual("react-native-safe-area-context/jest/mock").default,
);

const ids = travelTestIds.weather;
const weather = weatherFixture();

function setup(overrides: Record<string, unknown> = {}) {
  const vm = {
    cells: weather.days.map((day) => ({
      city: "",
      date: day.date,
      day,
      label: day.date.slice(5),
      weekday: "Mon",
    })),
    chooseCity: jest.fn(),
    current: weather.days[0],
    currentCity: "Lisbon",
    error: undefined,
    failedCities: [],
    hidden: false,
    hours: 1,
    isLoading: false,
    missing: [],
    noCity: false,
    onOpenDay: jest.fn(),
    onRetry: jest.fn(),
    onSelectCity: jest.fn(),
    onSelectDay: jest.fn(),
    options: [
      { key: "ITINERARY" },
      { key: "d-1", name: "Lisbon" },
      { key: "d-2", name: "Porto" },
    ],
    stale: false,
    summaries: [
      {
        city: "Lisbon",
        days: 2,
        destinationId: "d-1",
        kind: "FORECAST",
        max: 15,
        min: 10,
        rainDays: 1,
      },
      {
        city: "Porto",
        days: 1,
        destinationId: "d-2",
        kind: "TYPICAL",
        max: 14,
        min: 7,
        rainDays: 0,
      },
    ],
    truncated: false,
    unavailable: false,
    value: "ITINERARY",
    ...overrides,
  };

  jest.mocked(useWeatherSectionViewModel).mockReturnValue(vm as never);
  render(<WeatherSection trip={tripFixture()} />);

  return vm;
}

beforeEach(() => jest.clearAllMocks());

describe("WeatherSection (spec 158 FR 21)", () => {
  it("SHOULD show the summary per city, the day cells, the selected day AND open the day", () => {
    const vm = setup();

    expect(screen.getByTestId(ids.section)).toBeTruthy();
    expect(screen.getByText(/travel\.weather\.summary\.forecast/)).toBeTruthy();
    expect(screen.getByTestId(ids.cell("2027-04-12"))).toBeTruthy();
    expect(screen.getByTestId(ids.citySelector)).toBeTruthy();

    fireEvent.press(screen.getByTestId(ids.cell("2027-04-13")));
    fireEvent.press(screen.getByTestId(ids.seeDay));

    expect(vm.onSelectDay).toHaveBeenCalledWith("2027-04-13");
    expect(vm.onOpenDay).toHaveBeenCalled();
  });

  it("SHOULD render nothing WHEN hidden", () => {
    setup({ hidden: true });

    expect(screen.queryByTestId(ids.section)).toBeNull();
  });

  it("SHOULD not offer a selector for a single city", () => {
    setup({ options: [{ key: "d-1", name: "Lisbon" }] });

    expect(screen.queryByTestId(ids.citySelector)).toBeNull();
  });

  it("SHOULD show the stale warning with the hours", () => {
    setup({ hours: 7, stale: true });

    expect(screen.getByTestId(ids.stale)).toBeTruthy();
  });

  it("SHOULD show the unavailable state with a retry", () => {
    const vm = setup({ unavailable: true });

    expect(screen.getByTestId(ids.unavailable)).toBeTruthy();

    fireEvent.press(screen.getByText(/travel\.weather\.retry/));

    expect(vm.onRetry).toHaveBeenCalled();
  });

  it("SHOULD say which city has no weather AND give a retry WHEN the others do", () => {
    const vm = setup({
      error: "CIRCUIT_OPEN",
      failedCities: [
        {
          countryCode: "BR",
          geoStatus: "PENDING",
          id: "d-9",
          name: "Paranavai",
        },
      ],
    });

    expect(screen.getByText(/travel\.weather\.cityFailed/)).toBeTruthy();
    expect(
      screen.getByText(/travel\.weather\.error\.CIRCUIT_OPEN/),
    ).toBeTruthy();

    fireEvent.press(screen.getByTestId(ids.cityRetry("d-9")));

    expect(vm.onRetry).toHaveBeenCalled();
  });

  it("SHOULD show the reason WHEN the weather failed, instead of asking for a city", () => {
    setup({ error: "FAILED", unavailable: true });

    expect(screen.getByTestId(ids.error)).toBeTruthy();
    expect(screen.getByText(/travel\.weather\.error\.FAILED/)).toBeTruthy();
    expect(screen.queryByTestId(ids.noCity)).toBeNull();
  });

  it("SHOULD ask to choose the city WHEN no day has one", () => {
    const vm = setup({ noCity: true });

    fireEvent.press(screen.getByTestId(ids.chooseCity));

    expect(vm.chooseCity).toHaveBeenCalled();
  });

  it("SHOULD say a destination was not found AND note the first 90 days", () => {
    setup({
      missing: [
        { countryCode: "PT", geoStatus: "NOT_FOUND", id: "x", name: "Vila" },
      ],
      truncated: true,
    });

    expect(screen.getByText(/travel\.weather\.notFound(?!Body)/)).toBeTruthy();
    expect(screen.getByText(/travel\.weather\.truncated/)).toBeTruthy();
  });

  it("SHOULD show the loading skeleton", () => {
    setup({ isLoading: true });

    expect(screen.queryByTestId(ids.seeDay)).toBeNull();
  });
});
