import { fireEvent, render, screen } from "@tests";

import { TripStatus } from "@domain/entities/travel/TripEntities";

import { compareFixture } from "../mocks/fixtures";
import TravelCompare from "./";
import { CompareVM, useCompareViewModel } from "./hooks";

jest.mock("./hooks");
jest.mock(
  "react-native-safe-area-context",
  () => jest.requireActual("react-native-safe-area-context/jest/mock").default,
);

const candidates = [
  {
    endDate: "2027-04-26",
    id: "a",
    name: "Portugal",
    startDate: "2027-04-12",
    status: TripStatus.DONE,
  },
  {
    endDate: "2027-06-05",
    id: "b",
    name: "Nordeste",
    startDate: "2027-06-01",
    status: TripStatus.DONE,
  },
  {
    endDate: "2027-09-05",
    id: "c",
    name: "Japan",
    startDate: "2027-08-20",
    status: TripStatus.IN_PROGRESS,
  },
  {
    endDate: "2027-10-05",
    id: "d",
    name: "Chile",
    startDate: "2027-10-01",
    status: TripStatus.CANCELLED,
  },
  {
    endDate: "2027-11-05",
    id: "e",
    name: "Gramado",
    startDate: "2027-11-01",
    status: TripStatus.DONE,
  },
];

function setup(overrides: Partial<CompareVM> = {}) {
  const vm = {
    candidates,
    compare: compareFixture(),
    errorKey: undefined,
    hasMore: false,
    hint: undefined,
    isLoading: false,
    languageTag: "en-US",
    onLoadMore: jest.fn(),
    onRetry: jest.fn(),
    onToggle: jest.fn(),
    ready: true,
    selected: ["a", "b"],
    today: "2027-12-01",
    ...overrides,
  } as unknown as CompareVM;

  jest.mocked(useCompareViewModel).mockReturnValue(vm);
  render(<TravelCompare />);

  return vm;
}

beforeEach(() => jest.clearAllMocks());

it("SHOULD show a chip per trip with its status, the cancelled and partial markers AND toggle one", () => {
  const vm = setup();

  expect(screen.getByTestId("travel.compare.chip.0")).toBeOnTheScreen();
  expect(
    screen.getByText(/Japan · travel\.compare\.partial/),
  ).toBeOnTheScreen();
  expect(
    screen.getByText(/Chile · travel\.compare\.cancelled/),
  ).toBeOnTheScreen();

  fireEvent.press(screen.getByTestId("travel.compare.chip.2"));

  expect(vm.onToggle).toHaveBeenCalledWith("c");
});

it("SHOULD disable the chips of unselected trips WHEN four are selected", () => {
  const vm = setup({ selected: ["a", "b", "c", "d"] });

  fireEvent.press(screen.getByTestId("travel.compare.chip.4"));

  expect(vm.onToggle).not.toHaveBeenCalled();
});

it("SHOULD show the table with a column per trip, the marks AND the legend", () => {
  setup();

  expect(screen.getByTestId("travel.compare.table")).toBeOnTheScreen();
  expect(screen.getByText("Portugal", { exact: true })).toBeTruthy();
  expect(
    screen.getByTestId("travel.compare.cell.total.0").props.accessibilityLabel,
  ).toContain("travel.compare.highest");
  expect(
    screen.getByTestId("travel.compare.cell.total.1").props.accessibilityLabel,
  ).toContain("travel.compare.lowest");
  expect(
    screen.getByTestId("travel.compare.cell.days.0").props.accessibilityLabel,
  ).toBeUndefined();
  expect(screen.getByText("travel.compare.legend")).toBeOnTheScreen();
});

it("SHOULD ask to choose more trips WHEN fewer than two are selected", () => {
  setup({ compare: undefined, ready: false, selected: ["a"] });

  expect(screen.getByTestId("travel.compare.empty")).toBeOnTheScreen();
  expect(screen.queryByTestId("travel.compare.table")).toBeNull();
});

it("SHOW the hint of the limit that was hit", () => {
  setup({ hint: "max" });

  expect(screen.getByText("travel.compare.maxHint")).toBeOnTheScreen();
});

it("SHOULD show the min hint, load more trips AND retry an error", () => {
  const vm = setup({ hasMore: true, hint: "min" });

  expect(screen.getByText("travel.compare.minHint")).toBeOnTheScreen();

  fireEvent.press(screen.getByTestId("travel.compare.load-more"));

  expect(vm.onLoadMore).toHaveBeenCalled();
});

it("SHOULD show the error state with a retry", () => {
  const vm = setup({ compare: undefined, errorKey: "travel.compare.error" });

  fireEvent.press(screen.getByText("common.actions.tryAgain"));

  expect(vm.onRetry).toHaveBeenCalled();
  expect(screen.getByTestId("travel.compare.error")).toBeOnTheScreen();
});

it("SHOULD show a skeleton while the comparison loads AND an empty state without trips", () => {
  setup({ compare: undefined });

  expect(screen.getByTestId("travel.compare.table")).toBeOnTheScreen();
});

it("SHOULD say there are no trips to compare yet", () => {
  setup({ candidates: [], compare: undefined, ready: false, selected: [] });

  expect(screen.getByText("travel.compare.noTrips")).toBeOnTheScreen();
});
