import { fireEvent, render, screen } from "@tests";

import { useBreakpoint } from "@presentation/theme";

import TripPlanModal from "./";
import { TripPlanVM, useTripPlanViewModel } from "./hooks";

jest.mock("./hooks");

function setup(overrides: Partial<TripPlanVM> = {}) {
  const vm = {
    days: 15,
    destinationsCount: 3,
    endDate: "2028-04-15",
    endErrorKey: undefined,
    errorKey: undefined,
    estimateText: "R$ 38,000",
    failureKey: undefined,
    hasNotes: true,
    isLoading: false,
    isSaving: false,
    onClose: jest.fn(),
    onConfirm: jest.fn(),
    onEndChange: jest.fn(),
    onRetry: jest.fn(),
    onStartChange: jest.fn(),
    placeCount: 12,
    prefill: {
      days: 15,
      endDate: "2028-04-15",
      startDate: "2028-04-01",
      whenLabel: "April 2028",
    },
    startDate: "2028-04-01",
    startErrorKey: undefined,
    travelersCount: 2,
    tripName: "Japan in spring",
    ...overrides,
  } as unknown as TripPlanVM;

  jest.mocked(useTripPlanViewModel).mockReturnValue(vm);
  render(<TripPlanModal />);

  return vm;
}

beforeEach(() => jest.clearAllMocks());

describe("TripPlanModal (spec 164 FR 14)", () => {
  it("SHOULD show the prefilled dates, the suggestion AND the comes along box", () => {
    setup();

    expect(screen.getByTestId("travel.plan.sheet")).toBeOnTheScreen();
    expect(screen.getByTestId("travel.plan.start")).toBeOnTheScreen();
    expect(screen.getByTestId("travel.plan.end")).toBeOnTheScreen();
    expect(screen.getByTestId("travel.plan.comesAlong")).toBeOnTheScreen();
    expect(
      screen.getByText(
        /travel\.idea\.plan\.hintSuggestedFull .*15.*April 2028/,
      ),
    ).toBeOnTheScreen();
    expect(
      screen.getByText(
        /travel\.idea\.plan\.statusLine .*"status":"travel\.status\.PLANNING"/,
      ),
    ).toBeOnTheScreen();
    expect(
      screen.getByText(/travel\.idea\.comesAlong\.general/),
    ).toBeOnTheScreen();
    expect(
      screen.getByText(/travel\.idea\.comesAlong\.places/),
    ).toBeOnTheScreen();
    expect(
      screen.getByText(/travel\.idea\.comesAlong\.estimate/),
    ).toBeOnTheScreen();
  });

  it("SHOULD confirm AND cancel", () => {
    const vm = setup();

    fireEvent.press(screen.getByTestId("travel.plan.confirm"));
    fireEvent.press(screen.getByTestId("travel.plan.cancel"));

    expect(vm.onConfirm).toHaveBeenCalled();
    expect(vm.onClose).toHaveBeenCalled();
  });

  it("SHOULD show the generic hint without a prefill, the note-only line AND inline errors", () => {
    setup({
      endDate: undefined,
      endErrorKey: "travel.idea.plan.datesRequired",
      estimateText: undefined,
      failureKey: "travel.errors.TRIP_STATUS_NOT_ALLOWED",
      prefill: null,
      startDate: undefined,
      startErrorKey: "travel.idea.plan.datesRequired",
    });

    expect(screen.getByText("travel.idea.plan.hint")).toBeOnTheScreen();
    expect(
      screen.getByText(/travel\.idea\.comesAlong\.noteOnly/),
    ).toBeOnTheScreen();
    expect(screen.getAllByText("travel.idea.plan.datesRequired")).toHaveLength(
      2,
    );
    expect(
      screen.getByText("travel.errors.TRIP_STATUS_NOT_ALLOWED"),
    ).toBeOnTheScreen();
  });

  it("SHOULD show loading AND the error with retry", () => {
    setup({ isLoading: true });
    expect(screen.getByTestId("travel.plan.sheet")).toBeOnTheScreen();
    screen.unmount();

    const vm = setup({ errorKey: "travel.detail.error", isLoading: false });

    fireEvent.press(screen.getByText("common.actions.tryAgain"));
    expect(vm.onRetry).toHaveBeenCalled();
  });

  it("SHOULD use the wide row of dates on a wide screen AND hide empty optional lines", () => {
    jest.mocked(useBreakpoint).mockReturnValue("expanded");

    try {
      setup({
        days: 0,
        endDate: undefined,
        estimateText: undefined,
        hasNotes: false,
        placeCount: 0,
        prefill: null,
        startDate: undefined,
        tripName: "",
      });

      expect(screen.queryByTestId("travel.plan.sheet-status")).toBeNull();
      expect(
        screen.getByText(/travel\.idea\.comesAlong\.general/),
      ).toBeOnTheScreen();
      expect(screen.queryByText(/travel\.idea\.comesAlong\.places/)).toBeNull();
      expect(
        screen.queryByText(/travel\.idea\.comesAlong\.estimate/),
      ).toBeNull();
      expect(
        screen.queryByText(/travel\.idea\.comesAlong\.noteOnly/),
      ).toBeNull();
      expect(
        screen.getByTestId("travel.plan.sheet").props.subtitle,
      ).toBeUndefined();
    } finally {
      jest.mocked(useBreakpoint).mockReturnValue("compact");
    }
  });
});
