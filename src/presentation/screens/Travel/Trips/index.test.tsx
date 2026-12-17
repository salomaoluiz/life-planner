import { fireEvent, render, screen } from "@tests";

import { useBreakpoint } from "@presentation/theme";

import { modelFixture, owners } from "../mocks/fixtures";
import TravelTrips from "./";
import { TripsVM, useTripsViewModel } from "./hooks";

jest.mock("./hooks");
jest.mock(
  "react-native-safe-area-context",
  () => jest.requireActual("react-native-safe-area-context/jest/mock").default,
);

function setup(overrides: Partial<TripsVM> = {}) {
  const vm = {
    canLoadMore: false,
    counts: { cancelled: 1, ideas: 0, inProgress: 1, past: 2, upcoming: 2 },
    errorKey: undefined,
    ideas: [],
    inProgress: [modelFixture({ id: "run", status: "IN_PROGRESS" as never })],
    isEmpty: false,
    isLoading: false,
    isLoadingMore: false,
    onLoadMore: jest.fn(),
    onNewIdeaPress: jest.fn(),
    onNewPress: jest.fn(),
    onPlanPress: jest.fn(),
    onRetry: jest.fn(),
    onShowCancelledChange: jest.fn(),
    onTabChange: jest.fn(),
    onTripPress: jest.fn(),
    pastGroups: [],
    showCancelled: false,
    showOwnerChip: owners.length > 1,
    tab: "upcoming",
    upcoming: [modelFixture({ id: "up" })],
    ...overrides,
  } as unknown as TripsVM;

  jest.mocked(useTripsViewModel).mockReturnValue(vm);
  render(<TravelTrips />);

  return vm;
}

beforeEach(() => jest.clearAllMocks());

it("SHOULD show the trips in progress, the tabs with their counts AND the upcoming cards", () => {
  const vm = setup();

  expect(screen.getByTestId("travel.list.in-progress")).toBeOnTheScreen();
  expect(screen.getByTestId("travel.list.trip-run")).toBeOnTheScreen();
  expect(screen.getByTestId("travel.list.trip-up")).toBeOnTheScreen();
  expect(screen.getByTestId("travel.list.tabs")).toBeOnTheScreen();

  fireEvent.press(screen.getByTestId("travel.list.trip-up"));
  fireEvent.press(screen.getByTestId("travel.list.new"));

  expect(vm.onTripPress).toHaveBeenCalledWith("up");
  expect(vm.onNewPress).toHaveBeenCalled();
});

it("SHOULD say there are no upcoming trips AND offer more pages", () => {
  const vm = setup({ canLoadMore: true, inProgress: [], upcoming: [] });

  expect(screen.getByTestId("travel.list.empty")).toBeOnTheScreen();
  fireEvent.press(screen.getByTestId("travel.list.load-more"));
  expect(vm.onLoadMore).toHaveBeenCalled();
});

it("SHOULD show the past timeline by year with the show cancelled checkbox", () => {
  const vm = setup({
    inProgress: [],
    pastGroups: [
      {
        items: [
          modelFixture({
            id: "old",
            startDate: "2026-02-01",
            status: "DONE" as never,
          }),
        ],
        year: "2026",
      },
    ],
    tab: "past",
  });

  expect(screen.getByText("2026")).toBeOnTheScreen();
  expect(screen.getByTestId("travel.list.trip-old")).toBeOnTheScreen();

  fireEvent.press(screen.getByTestId("travel.list.cancelled"));

  expect(vm.onShowCancelledChange).toHaveBeenCalledWith(true);
});

it("SHOULD say there are no past trips AND hide the cancelled checkbox without cancelled trips", () => {
  setup({
    counts: { cancelled: 0, ideas: 0, inProgress: 0, past: 0, upcoming: 0 },
    inProgress: [],
    pastGroups: [],
    tab: "past",
  });

  expect(screen.getByText("travel.list.emptyPast")).toBeOnTheScreen();
  expect(screen.queryByTestId("travel.list.cancelled")).toBeNull();
});

it("SHOULD show the loading, error AND first-time empty states", () => {
  setup({ isLoading: true });
  expect(screen.getByTestId("travel.list.loading")).toBeOnTheScreen();
  screen.unmount();

  const vm = setup({ errorKey: "travel.list.error" });
  fireEvent.press(screen.getByText("common.actions.tryAgain"));
  expect(vm.onRetry).toHaveBeenCalled();
  screen.unmount();

  const empty = setup({ isEmpty: true });
  // Spec 164 FR 11: the tabs (and the Ideas tab) are reachable even when there is no trip yet.
  expect(screen.getByTestId("travel.list.ideasTab")).toBeOnTheScreen();
  fireEvent.press(screen.getAllByText("travel.list.new")[1]);
  expect(empty.onNewPress).toHaveBeenCalled();
});

it("SHOULD show the Ideas tab with its line, the FAB new idea AND open an idea card (spec 164)", () => {
  const idea = modelFixture({
    endDate: undefined,
    estimate: null,
    id: "idea-1",
    idea: { durationDays: 6, placeCount: 0, whenMonth: null, whenYear: 2027 },
    name: "Fernando de Noronha",
    startDate: undefined,
    status: "IDEA" as never,
  });
  const vm = setup({
    counts: { cancelled: 1, ideas: 1, inProgress: 0, past: 2, upcoming: 2 },
    ideas: [idea],
    inProgress: [],
    tab: "ideas",
  });

  expect(screen.getByTestId("travel.list.ideasTab")).toBeOnTheScreen();
  expect(screen.getByText("travel.list.ideasSubtitle")).toBeOnTheScreen();
  expect(screen.getByTestId("travel.list.trip-idea-1")).toBeOnTheScreen();

  fireEvent.press(screen.getByTestId("travel.list.trip-idea-1"));
  fireEvent.press(screen.getByTestId("travel.list.newIdea"));

  expect(vm.onTripPress).toHaveBeenCalledWith("idea-1");
  expect(vm.onNewIdeaPress).toHaveBeenCalled();
  screen.unmount();

  const upcoming = setup();
  fireEvent.press(screen.getByTestId("travel.list.ideasTab"));
  expect(upcoming.onTabChange).toHaveBeenCalledWith("ideas");
});

it("SHOULD show the empty ideas state with the new idea action (spec 164 FR 11)", () => {
  const vm = setup({
    counts: { cancelled: 0, ideas: 0, inProgress: 0, past: 0, upcoming: 0 },
    ideas: [],
    inProgress: [],
    isEmpty: true,
    tab: "ideas",
  });

  expect(screen.getByText("travel.list.emptyIdeasTitle")).toBeOnTheScreen();
  expect(screen.getByText("travel.list.emptyIdeasBody")).toBeOnTheScreen();

  fireEvent.press(screen.getByText("travel.list.newIdea"));

  expect(vm.onNewIdeaPress).toHaveBeenCalled();
  expect(screen.getByTestId("travel.list.ideasTab")).toBeOnTheScreen();
});

it("SHOULD use the wide grid layout AND the header new idea button on a wide screen (spec 164)", () => {
  jest.mocked(useBreakpoint).mockReturnValue("expanded");

  try {
    const idea = modelFixture({
      endDate: undefined,
      estimate: null,
      id: "idea-1",
      idea: { durationDays: 6, placeCount: 0, whenMonth: null, whenYear: 2027 },
      name: "Fernando de Noronha",
      startDate: undefined,
      status: "IDEA" as never,
    });
    const vm = setup({
      ideas: [idea],
      inProgress: [],
      pastGroups: [
        {
          items: [
            modelFixture({
              id: "old",
              startDate: "2026-02-01",
              status: "DONE" as never,
            }),
          ],
          year: "2026",
        },
      ],
      tab: "ideas",
      upcoming: [modelFixture({ id: "up" })],
    });

    expect(screen.getByTestId("travel.list.newIdea")).toBeOnTheScreen();
    fireEvent.press(screen.getByTestId("travel.list.newIdea"));
    expect(vm.onNewIdeaPress).toHaveBeenCalled();

    screen.unmount();

    jest.mocked(useTripsViewModel).mockReturnValue({
      ...vm,
      ideas: [],
      inProgress: [modelFixture({ id: "run", status: "IN_PROGRESS" as never })],
      pastGroups: [
        {
          items: [
            modelFixture({
              id: "old-wide",
              startDate: "2026-02-01",
              status: "DONE" as never,
            }),
          ],
          year: "2026",
        },
      ],
      tab: "past",
      upcoming: [modelFixture({ id: "up-wide" })],
    } as unknown as TripsVM);
    render(<TravelTrips />);

    expect(screen.getByTestId("travel.list.trip-old-wide")).toBeOnTheScreen();
    fireEvent.press(screen.getByTestId("travel.list.ideasTab"));
    expect(vm.onTabChange).toHaveBeenCalledWith("ideas");
    screen.unmount();

    jest.mocked(useTripsViewModel).mockReturnValue({
      ...vm,
      inProgress: [],
      pastGroups: [],
      tab: "upcoming",
      upcoming: [modelFixture({ id: "up-wide-2" })],
    } as unknown as TripsVM);
    render(<TravelTrips />);

    expect(screen.getByTestId("travel.list.trip-up-wide-2")).toBeOnTheScreen();
  } finally {
    jest.mocked(useBreakpoint).mockReturnValue("compact");
  }
});
