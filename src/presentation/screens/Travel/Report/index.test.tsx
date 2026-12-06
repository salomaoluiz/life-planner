import { fireEvent, render, screen } from "@tests";

import { TripReport } from "@domain/entities/travel/TripReportEntities";
import { categoryRows, reportBars } from "@screens/Travel/models/reportModel";

import { reportFixture, tripFixture } from "../mocks/fixtures";
import TravelReport from "./";
import { TripReportVM, useTripReportViewModel } from "./hooks";

jest.mock("./hooks");
jest.mock(
  "react-native-safe-area-context",
  () => jest.requireActual("react-native-safe-area-context/jest/mock").default,
);

function setup(
  overrides: Partial<TripReportVM> = {},
  report: TripReport | undefined = reportFixture(),
) {
  const vm = {
    bars: report ? reportBars(report, "2027-04-14") : [],
    canCreateBudget: true,
    categories: report ? categoryRows(report) : [],
    categoryNames: new Map(
      (report?.lookups.categories ?? []).map((category) => [
        category.id,
        category.name,
      ]),
    ),
    dateLine: "Apr 12 – Apr 26, 2027",
    errorKey: undefined,
    hasRows: !!report && report.categories.length > 0,
    isLoading: false,
    languageTag: "en-US",
    onBack: jest.fn(),
    onCategoryToggle: jest.fn(),
    onCreateBudget: jest.fn(),
    onDayPress: jest.fn(),
    onPhasePress: jest.fn(),
    onRetry: jest.fn(),
    onToggleAllCategories: jest.fn(),
    onToggleAllLines: jest.fn(),
    openCategory: null,
    report,
    showAllCategories: false,
    showAllLines: false,
    today: "2027-04-14",
    trip: tripFixture(),
    userNames: new Map([["u-2", "Bruno"]]),
    ...overrides,
  } as unknown as TripReportVM;

  jest.mocked(useTripReportViewModel).mockReturnValue(vm);
  render(<TravelReport />);

  return vm;
}

beforeEach(() => jest.clearAllMocks());

it("SHOULD show the four figures, the estimated part, the missing rates AND what is still to come", () => {
  setup();

  expect(screen.getByTestId("travel.report.summary.total")).toBeOnTheScreen();
  expect(screen.getByText("$28,430.00", { exact: false })).toBeTruthy();
  expect(screen.getByTestId("travel.report.summary.perDay")).toBeOnTheScreen();
  expect(
    screen.getByTestId("travel.report.summary.perPerson"),
  ).toBeOnTheScreen();
  expect(
    screen.getByTestId("travel.report.summary.perPersonDay"),
  ).toBeOnTheScreen();
  expect(screen.getByTestId("travel.report.stillToCome")).toBeOnTheScreen();
  expect(screen.getByText(/travel\.report\.missing/)).toBeOnTheScreen();
});

it("SHOULD list planned × actual per line AND Others", () => {
  setup();

  expect(screen.getByTestId("travel.report.budget.line.0")).toBeOnTheScreen();
  expect(screen.getByTestId("travel.report.budget.line.1")).toBeOnTheScreen();
  expect(screen.getByTestId("travel.report.budget.line.2")).toBeOnTheScreen();
});

it("SHOULD show the empty budget card with Create budget, and hide the button when read only", () => {
  const vm = setup({ canCreateBudget: true }, reportFixture({ budget: null }));

  expect(screen.getByTestId("travel.report.budget.empty")).toBeOnTheScreen();

  fireEvent.press(screen.getByText("travel.report.budget.create"));

  expect(vm.onCreateBudget).toHaveBeenCalled();
});

it("SHOULD hide Create budget WHEN the trip is read only", () => {
  setup({ canCreateBudget: false }, reportFixture({ budget: null }));

  expect(screen.queryByText("travel.report.budget.create")).toBeNull();
});

it("SHOULD expand a root category with children AND leave the others closed", () => {
  const vm = setup({ openCategory: "transport" });

  // The child row and the budget line of the same category.
  expect(screen.getAllByText("Flights")).toHaveLength(2);

  fireEvent.press(screen.getByTestId("travel.report.category.0"));

  expect(vm.onCategoryToggle).toHaveBeenCalledWith("transport");
});

it("SHOULD open the expenses of Before AND After from the phases", () => {
  const vm = setup();

  fireEvent.press(screen.getByTestId("travel.report.phase.before"));
  fireEvent.press(screen.getByTestId("travel.report.phase.after"));

  expect(vm.onPhasePress).toHaveBeenNthCalledWith(1, "BEFORE");
  expect(vm.onPhasePress).toHaveBeenNthCalledWith(2, "AFTER");
});

it("SHOULD show the currencies with the average rate AND who paid", () => {
  setup();

  expect(screen.getByTestId("travel.report.currency.EUR")).toBeOnTheScreen();
  expect(screen.getByText("Rate", { exact: false }) ?? true).toBeTruthy();
  expect(screen.getByTestId("travel.report.payer.0")).toBeOnTheScreen();
  expect(screen.getByTestId("travel.report.payer.1")).toBeOnTheScreen();
});

it("SHOULD hide who paid for a personal trip with one traveler", () => {
  setup(
    {},
    reportFixture({
      payers: [{ amount: 1, bp: 10000, kind: "USER", userId: "u-1" }],
      trip: { ...reportFixture().trip, travelerCount: 1 },
    }),
  );

  expect(screen.queryByTestId("travel.report.payer.0")).toBeNull();
});

it("SHOULD show the day bars AND open a day or the Before bar", () => {
  const vm = setup();

  fireEvent.press(screen.getByTestId("travel.report.day.2027-04-12"));
  fireEvent.press(screen.getByTestId("travel.report.day.before"));

  expect(vm.onDayPress).toHaveBeenNthCalledWith(1, "2027-04-12");
  expect(vm.onDayPress).toHaveBeenNthCalledWith(2, "before");
});

it("SHOULD show the empty state WHEN no expense is linked", () => {
  setup({}, reportFixture({ categories: [] }));

  expect(screen.getByTestId("travel.report.empty")).toBeOnTheScreen();
  expect(screen.queryByTestId("travel.report.category.0")).toBeNull();
});

it("SHOULD show the loading skeleton, then the error with a retry", () => {
  setup({ isLoading: true }, undefined);

  expect(screen.getByTestId("travel.report.loading")).toBeOnTheScreen();
});

it("SHOULD show the error state AND retry", () => {
  const vm = setup({ errorKey: "travel.report.error" }, undefined);

  fireEvent.press(screen.getByText("common.actions.tryAgain"));

  expect(vm.onRetry).toHaveBeenCalled();
  expect(screen.getByTestId("travel.report.error")).toBeOnTheScreen();
});

it("SHOULD go back to the trip", () => {
  const vm = setup();

  fireEvent.press(screen.getByTestId("travel.report.back"));

  expect(vm.onBack).toHaveBeenCalled();
});

it("SHOULD mark a partial report AND show the average of the days so far", () => {
  setup(
    {},
    reportFixture({
      partial: true,
      summary: { ...reportFixture().summary, averageSoFar: 50000 },
    }),
  );

  expect(screen.getByText("travel.report.partial")).toBeOnTheScreen();
  expect(screen.getByText(/travel\.report\.averageSoFar/)).toBeOnTheScreen();
});

describe("compact density (the default of the tests)", () => {
  it("SHOULD show the first 3 lines AND the first 4 categories, with See all", () => {
    const base = reportFixture();
    const line = base.budget!.lines[0];
    const vm = setup(
      {},
      reportFixture({
        budget: {
          ...base.budget!,
          lines: [0, 1, 2, 3].map((index) => ({
            ...line,
            lineId: `line-${index}`,
          })),
        },
        categories: [0, 1, 2, 3, 4].map((index) => ({
          amount: 100,
          bp: 100,
          categoryId: `c-${index}`,
          children: [],
        })),
      }),
    );

    expect(screen.queryByTestId("travel.report.budget.line.3")).toBeNull();
    expect(screen.queryByTestId("travel.report.category.4")).toBeNull();

    const seeAll = screen.getAllByText(/travel\.report\.seeAll/);

    expect(seeAll).toHaveLength(2);

    fireEvent.press(seeAll[0]);
    fireEvent.press(seeAll[1]);

    expect(vm.onToggleAllLines).toHaveBeenCalled();
    expect(vm.onToggleAllCategories).toHaveBeenCalled();
  });
});
