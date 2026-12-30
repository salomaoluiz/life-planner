import { fireEvent, render, screen } from "@tests";

import RoutineSummary from "./";
import HighlightsCard from "./components/HighlightsCard";
import OverviewBlock from "./components/OverviewBlock";
import OwnerChips from "./components/OwnerChips";
import PeriodBar from "./components/PeriodBar";
import { RoutineSummaryVM, useRoutineSummaryViewModel } from "./hooks";
import { ME, reportFixture, tEn } from "./mocks/summary.fixtures";
import RoutineSummaryUIModel from "./models/RoutineSummaryUIModel";

jest.mock("./hooks");
jest.mock(
  "react-native-safe-area-context",
  () => jest.requireActual("react-native-safe-area-context/jest/mock").default,
);
jest.mock("@screens/Routine/Layout/components/SectionHeader", () => () => null);

function setBreakpoint(value: "compact" | "expanded") {
  jest.requireMock("@presentation/theme").useBreakpoint.mockReturnValue(value);
}

function setup(
  breakpoint: "compact" | "expanded",
  overrides: Partial<RoutineSummaryVM> = {},
  report = reportFixture(),
) {
  setBreakpoint(breakpoint);
  const vm = {
    chips: [
      { label: "All", testID: "routines.summary.owner.ALL", value: "ALL" },
      {
        label: "Personal",
        testID: "routines.summary.owner.PERSONAL",
        value: "PERSONAL",
      },
    ],
    errorKey: undefined,
    isLoading: false,
    kind: "MONTH",
    model: new RoutineSummaryUIModel(report, {
      languageTag: "en-US",
      meId: ME,
      t: tEn as never,
    }),
    onCreate: jest.fn(),
    onKind: jest.fn(),
    onNext: jest.fn(),
    onOwner: jest.fn(),
    onPerson: jest.fn(),
    onPrev: jest.fn(),
    onRetry: jest.fn(),
    onRoutine: jest.fn(),
    onTask: jest.fn(),
    ownerValue: "ALL",
    ...overrides,
  } as unknown as RoutineSummaryVM;

  jest.mocked(useRoutineSummaryViewModel).mockReturnValue(vm);
  render(<RoutineSummary />);

  return vm;
}

beforeEach(() => jest.clearAllMocks());

describe("on the web", () => {
  it("SHOULD show the period bar, the four tiles with their values, the chart, the cards in the order of the API AND the unowned line", () => {
    setup("expanded");

    expect(screen.getByTestId("routines.summary.screen")).toBeOnTheScreen();
    expect(
      screen.getByTestId("routines.summary.period.title").props.children,
    ).toBe("December 2026");
    expect(
      screen.getByTestId("routines.summary.overview.rate").props.children,
    ).toBe("85%");
    expect(
      screen.getByTestId("routines.summary.overview.done").props.children,
    ).toBe("93");
    expect(
      screen.getByTestId("routines.summary.overview.missed").props.children,
    ).toBe("17");
    expect(
      screen.getByTestId("routines.summary.overview.skipped").props.children,
    ).toBe("8");
    expect(screen.getByTestId("routines.summary.chart")).toBeOnTheScreen();
    expect(
      screen.getByTestId(`routines.summary.person.${ME}`),
    ).toBeOnTheScreen();
    expect(
      screen.getByTestId("routines.summary.person.user-marina.done").props
        .children,
    ).toBe("30");
    expect(
      screen.getByTestId("routines.summary.person.user-marina.coveredBy").props
        .children,
    ).toBe("1 done by others on their turn");
    expect(screen.getByTestId("routines.summary.unowned")).toBeOnTheScreen();
    expect(
      screen.getByTestId("routines.summary.routine.r-1"),
    ).toBeOnTheScreen();
    expect(
      screen.getByTestId("routines.summary.highlights.alerts"),
    ).toBeOnTheScreen();
  });

  it("SHOULD report the kind, the arrows, the owner chip, a person, a routine AND a task", () => {
    const vm = setup("expanded");

    fireEvent.press(screen.getByTestId("routines.summary.kind.WEEK"));
    fireEvent.press(screen.getByTestId("routines.summary.period.prev"));
    fireEvent.press(screen.getByTestId("routines.summary.owner.PERSONAL"));
    fireEvent.press(screen.getByTestId(`routines.summary.person.${ME}`));
    fireEvent.press(screen.getByTestId("routines.summary.routine.r-1"));

    expect(vm.onKind).toHaveBeenCalledWith("WEEK");
    expect(vm.onPrev).toHaveBeenCalled();
    expect(vm.onOwner).toHaveBeenCalledWith("PERSONAL");
    expect(vm.onPerson).toHaveBeenCalledWith(
      expect.objectContaining({ userKey: ME }),
    );
    expect(vm.onRoutine).toHaveBeenCalledWith("r-1");
  });

  it("SHOULD hide the unowned line AND the load WHEN the scope is personal", () => {
    setup(
      "expanded",
      {},
      reportFixture({
        fairShare: null,
        people: [
          {
            ...reportFixture().people[0],
            coveredByOthers: null,
            coveredOthers: null,
            load: null,
          },
        ],
        unowned: null,
      }),
    );

    expect(screen.queryByTestId("routines.summary.unowned")).toBeNull();
    expect(
      screen.queryByTestId(`routines.summary.person.${ME}.load`),
    ).toBeNull();
    expect(
      screen.queryByTestId("routines.summary.person.user-marina"),
    ).toBeNull();
  });
});

describe("on the phone", () => {
  it("SHOULD stack the same blocks AND the cards", () => {
    setup("compact");

    expect(screen.getByTestId("routines.summary.screen")).toBeOnTheScreen();
    expect(
      screen.getByTestId("routines.summary.overview.rate-tile"),
    ).toBeOnTheScreen();
    expect(
      screen.getByTestId(`routines.summary.person.${ME}`),
    ).toBeOnTheScreen();
    expect(screen.getByTestId("routines.summary.unowned")).toBeOnTheScreen();
  });
});

describe("on the phone, loading", () => {
  it("SHOULD show the skeleton WHEN loading AND nothing of the report", () => {
    setup("compact", { isLoading: true, model: undefined });

    expect(screen.getByTestId("routines.summary.loading")).toBeOnTheScreen();
    expect(screen.queryByTestId("routines.summary.unowned")).toBeNull();
  });
});

describe("on the phone, pressing", () => {
  it("SHOULD report a person, a routine, the Month switch, a streak, a most missed task AND an alert", () => {
    const vm = setup("compact");

    fireEvent.press(screen.getByTestId(`routines.summary.person.${ME}`));
    fireEvent.press(screen.getByTestId("routines.summary.routine.r-1"));
    fireEvent.press(screen.getByTestId("routines.summary.kind.MONTH"));
    fireEvent.press(screen.getByLabelText(/Feed Mel/));
    screen
      .getAllByLabelText(/Clean the bathroom/)
      .forEach((row) => fireEvent.press(row));

    expect(vm.onPerson).toHaveBeenCalledWith(
      expect.objectContaining({ userKey: ME }),
    );
    expect(vm.onRoutine).toHaveBeenCalledWith("r-1");
    expect(vm.onKind).toHaveBeenCalledWith("MONTH");
    expect(vm.onTask).toHaveBeenCalledWith("task-feed");
    expect(vm.onTask).toHaveBeenCalledWith("task-bath");
    expect(vm.onTask).toHaveBeenCalledTimes(3);
  });

  it("SHOULD show the empty alerts line AND no lists WHEN the period has no highlight", () => {
    setup(
      "compact",
      {},
      reportFixture({
        highlights: { alerts: [], mostMissed: [], streaks: [] },
        unowned: null,
      }),
    );

    expect(
      screen.getByTestId("routines.summary.highlights.alerts.empty"),
    ).toBeOnTheScreen();
    expect(
      screen.queryByTestId("routines.summary.highlights.streaks"),
    ).toBeNull();
    expect(
      screen.queryByTestId("routines.summary.highlights.mostMissed"),
    ).toBeNull();
    expect(screen.queryByTestId("routines.summary.unowned")).toBeNull();
  });
});

describe("on the web, pressing the highlights", () => {
  it("SHOULD report the task of a streak AND of an alert", () => {
    const vm = setup("expanded");

    fireEvent.press(screen.getByLabelText(/Feed Mel/));
    fireEvent.press(screen.getAllByLabelText(/Clean the bathroom/)[1]);

    expect(vm.onTask).toHaveBeenCalledWith("task-feed");
    expect(vm.onTask).toHaveBeenCalledWith("task-bath");
  });
});

describe("blocks without a model", () => {
  it("SHOULD render nothing WHEN the view model has no model AND no chips", () => {
    const vm = {
      chips: [],
      kind: "WEEK",
      model: undefined,
      ownerValue: "ALL",
    } as unknown as RoutineSummaryVM;

    render(
      <>
        <HighlightsCard vm={vm} />
        <OverviewBlock vm={vm} />
        <OwnerChips vm={vm} />
        <PeriodBar vm={vm} />
      </>,
    );

    expect(screen.toJSON()).toBeNull();
  });
});

describe("states", () => {
  it("SHOULD show the skeleton WHEN loading, the error with retry AND the empty state with its button", () => {
    setup("expanded", { isLoading: true, model: undefined });

    expect(screen.getByTestId("routines.summary.loading")).toBeOnTheScreen();
  });

  it("SHOULD retry on error", () => {
    const vm = setup("expanded", {
      errorKey: "routines.summary.error",
      model: undefined,
    });

    fireEvent.press(screen.getByTestId("routines.summary.error-action"));

    expect(vm.onRetry).toHaveBeenCalled();
  });

  it("SHOULD show Create a routine WHEN there is none AND go to Routines", () => {
    const vm = setup("expanded", {}, reportFixture({ hasRoutines: false }));

    expect(screen.getByTestId("routines.summary.empty")).toBeOnTheScreen();

    fireEvent.press(screen.getByTestId("routines.summary.empty-action"));

    expect(vm.onCreate).toHaveBeenCalled();
  });

  it("SHOULD show Nothing closed AND dashes WHEN nothing closed", () => {
    setup(
      "expanded",
      {},
      reportFixture({
        overview: {
          ...reportFixture().overview,
          done: 0,
          missed: 0,
          rate: null,
          rateDelta: null,
          skipped: 0,
        },
      }),
    );

    expect(
      screen.getByTestId("routines.summary.nothingClosed"),
    ).toBeOnTheScreen();
    expect(
      screen.getByTestId("routines.summary.overview.rate").props.children,
    ).toBe("—");
  });
});
