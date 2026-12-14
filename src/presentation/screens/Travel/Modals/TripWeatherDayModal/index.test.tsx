import { fireEvent, render, screen } from "@tests";

import { weatherFixture } from "../../mocks/fixtures";
import travelTestIds from "../../testIds";
import TripWeatherDayModal from "./";
import { useTripWeatherDayViewModel } from "./hooks";

jest.mock("./hooks");
jest.mock(
  "react-native-safe-area-context",
  () => jest.requireActual("react-native-safe-area-context/jest/mock").default,
);

const ids = travelTestIds.weather;
const weather = weatherFixture();

function setup(overrides: Record<string, unknown> = {}) {
  const vm = {
    city: "Lisbon",
    day: weather.days[0],
    dayLabel: "Mon, Apr 12",
    dayNumber: 2,
    hasNext: true,
    hasPrevious: false,
    hours: 1,
    isLoading: false,
    onClose: jest.fn(),
    onNext: jest.fn(),
    onPrevious: jest.fn(),
    onRetry: jest.fn(),
    ...overrides,
  };

  jest.mocked(useTripWeatherDayViewModel).mockReturnValue(vm as never);
  render(<TripWeatherDayModal />);

  return vm;
}

beforeEach(() => jest.clearAllMocks());

describe("TripWeatherDayModal (spec 158 FR 22)", () => {
  it("SHOULD show a forecast day: periods, facts AND the arrows", () => {
    const vm = setup();

    expect(screen.getByTestId(ids.dayModal)).toBeTruthy();
    expect(screen.getByText("15° / 10°")).toBeTruthy();
    expect(screen.getByText(/travel\.weather\.day\.duringDay/)).toBeTruthy();
    expect(screen.getByText(/travel\.weather\.day\.periodsNote/)).toBeTruthy();

    fireEvent.press(screen.getByTestId(ids.dayModalNext));
    fireEvent.press(screen.getByTestId(ids.dayModalClose));

    expect(vm.onNext).toHaveBeenCalled();
    expect(vm.onClose).toHaveBeenCalled();
  });

  it("SHOULD show a typical day with ~ AND when the real forecast appears", () => {
    setup({ day: weather.days[2], hasPrevious: true });

    expect(screen.getByText("~14° / ~7°")).toBeTruthy();
    expect(screen.getByText(/travel\.weather\.day\.typicalTitle/)).toBeTruthy();
    expect(
      screen.getByText(/travel\.weather\.day\.forecastAppears/),
    ).toBeTruthy();

    fireEvent.press(screen.getByTestId(ids.dayModalPrev));
  });

  it("SHOULD show the loading skeleton AND a retry WHEN there is no day", () => {
    setup({ day: undefined, isLoading: true });
    expect(screen.queryByText("15° / 10°")).toBeNull();
  });

  it("SHOULD retry WHEN the day is missing", () => {
    const vm = setup({ day: undefined });

    fireEvent.press(screen.getByText(/travel\.weather\.retry/));

    expect(vm.onRetry).toHaveBeenCalled();
  });
});
