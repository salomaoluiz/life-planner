import { fireEvent, render, screen } from "@tests";

import { OccurrenceUI } from "@screens/Routine/models/OccurrenceUIModel";

import Today from "./";
import { TodayVM, useTodayViewModel } from "./hooks";

jest.mock("./hooks");
jest.mock(
  "react-native-safe-area-context",
  () => jest.requireActual("react-native-safe-area-context/jest/mock").default,
);

function row(overrides: Partial<OccurrenceUI> = {}): OccurrenceUI {
  return {
    assignees: [],
    badges: [],
    checkLabel: "Mark Dishes as done",
    dueDate: "2026-12-21",
    isFamily: true,
    key: "t-1.2026-12-21",
    maintenance: false,
    marked: false,
    menuLabel: "More actions for Dishes",
    meta: "House · 20:00",
    name: "Dishes",
    note: null,
    occurrence: { stockItems: [], stockMode: "AUTO" } as never,
    readOnly: false,
    room: null,
    routineColor: "#0E6B4F",
    routineIcon: "home",
    state: "PENDING",
    swap: null,
    taskId: "t-1",
    turn: null,
    ...overrides,
  };
}

function setBreakpoint(value: "compact" | "expanded" | "medium") {
  jest.requireMock("@presentation/theme").useBreakpoint.mockReturnValue(value);
}

function setup(overrides: Partial<TodayVM> = {}) {
  const vm = {
    allDone: false,
    backToToday: jest.fn(),
    banner: false,
    canGoNext: true,
    canGoPrev: true,
    chips: [],
    compact: true,
    dateLabel: "Mon, Dec 21",
    done: [],
    doneOpen: true,
    doneTitle: "Done and skipped · 0",
    errorKey: undefined,
    group: "PERIOD",
    isEmpty: false,
    isLoading: false,
    isToday: true,
    meId: "u-1",
    mutations: { dismissToast: jest.fn(), markDone: jest.fn(), toast: null },
    next: [],
    nextOpen: false,
    nextTitle: "Next days · 0",
    noRoutines: false,
    onAcceptRequest: jest.fn(),
    onBackRequest: jest.fn(),
    onCancelRequest: jest.fn(),
    onChangeOwner: jest.fn(),
    onCheck: jest.fn(),
    onDoNow: jest.fn(),
    onGroupChange: jest.fn(),
    onlyMine: false,
    onMarkBy: jest.fn(),
    onNewRoutine: jest.fn(),
    onNext: jest.fn(),
    onOnlyMineChange: jest.fn(),
    onOpenTask: jest.fn(),
    onOwnerChange: jest.fn(),
    onPass: jest.fn(),
    onPrev: jest.fn(),
    onRefuseRequest: jest.fn(),
    onRetry: jest.fn(),
    onSeeAllOverdue: jest.fn(),
    onSkip: jest.fn(),
    onSwap: jest.fn(),
    onToggleDone: jest.fn(),
    onToggleNext: jest.fn(),
    onUndo: jest.fn(),
    onUndoRequest: jest.fn(),
    ownerFilter: "ALL",
    previous: [],
    previousBadge: { count: 0, label: "0 overdue of yours" },
    previousSeeAll: null,
    previousTitle: "From previous days",
    progress: { done: 0, skipped: 0, total: 1 },
    requestBusyId: null,
    requestCards: [],
    requestResults: [],
    roomGroups: [],
    sections: [
      { key: "ANY", rows: [row()], title: "Any time", tone: "secondary" },
    ],
    today: "2026-12-21",
    weekGoals: [],
    weekGoalTitle: "Week goal",
    ...overrides,
  } as unknown as TodayVM;

  jest.mocked(useTodayViewModel).mockReturnValue(vm);
  render(<Today />);

  return vm;
}

beforeEach(() => setBreakpoint("compact"));

describe.each(["compact", "expanded"] as const)("on %s", (breakpoint) => {
  beforeEach(() => setBreakpoint(breakpoint));

  it("SHOULD list the sections AND tick a row", () => {
    const vm = setup();

    expect(screen.getByTestId("routines.today.screen")).toBeOnTheScreen();
    expect(screen.getByText("Any time")).toBeOnTheScreen();

    fireEvent.press(screen.getByTestId("routines.today.check.t-1.2026-12-21"));

    expect(vm.onCheck).toHaveBeenCalledWith(
      expect.objectContaining({ taskId: "t-1" }),
    );
  });

  it("SHOULD draw a card per room with its count AND the rows inside, the room without a color last (spec 185)", () => {
    setup({
      group: "ROOM",
      roomGroups: [
        {
          count: "1 of 2",
          dot: "#C2410C",
          key: "room-1",
          name: "Kitchen",
          rows: [
            row({ name: "Wash dishes" }),
            row({
              key: "t-2.2026-12-21",
              marked: true,
              name: "Clean stove",
              state: "DONE",
              taskId: "t-2",
            }),
          ],
        },
        {
          count: "0 of 1",
          dot: null,
          key: "NONE",
          name: "No room",
          rows: [
            row({ key: "t-3.2026-12-21", name: "Walk Mel", taskId: "t-3" }),
          ],
        },
      ],
      sections: [],
    });

    expect(screen.getByTestId("routines.today.group.room-1")).toBeOnTheScreen();
    expect(screen.getByText("Kitchen")).toBeOnTheScreen();
    expect(
      screen.getByTestId("routines.today.groupCount.room-1").props.children,
    ).toBe("1 of 2");
    expect(screen.getByText("Wash dishes")).toBeOnTheScreen();
    expect(screen.getByText("Clean stove")).toBeOnTheScreen();
    expect(screen.getByTestId("routines.today.group.NONE")).toBeOnTheScreen();
    expect(screen.getByText("No room")).toBeOnTheScreen();
  });

  it("SHOULD show the skeleton WHILE loading", () => {
    setup({ isLoading: true });

    expect(screen.getByTestId("routines.today.loading")).toBeOnTheScreen();
  });

  it("SHOULD show the error with a retry", () => {
    const vm = setup({ errorKey: "routines.today.errorLoad" });

    fireEvent.press(screen.getByText("common.actions.tryAgain"));

    expect(screen.getByTestId("routines.today.error")).toBeOnTheScreen();
    expect(vm.onRetry).toHaveBeenCalled();
  });

  it("SHOULD invite to create a routine WHEN there is none", () => {
    const vm = setup({ isEmpty: true, noRoutines: true });

    fireEvent.press(screen.getByText("routines.list.new", { exact: true }));

    expect(vm.onNewRoutine).toHaveBeenCalled();
  });

  it("SHOULD say there is nothing for the day", () => {
    setup({ isEmpty: true });

    expect(screen.getByText("routines.today.empty")).toBeOnTheScreen();
  });

  it("SHOULD say nothing is left WHEN everything is done, with the progress at 100%", () => {
    setup({
      allDone: true,
      done: [row({ marked: true, state: "DONE" })],
      progress: { done: 1, skipped: 0, total: 1 },
      sections: [],
    });

    expect(screen.getByText("routines.today.allDone")).toBeOnTheScreen();
    expect(screen.getByTestId("routines.today.done-section")).toBeOnTheScreen();
  });

  it("SHOULD show the previous days in their own section", () => {
    setup({ previous: [row({ name: "Water plants" })] });

    expect(screen.getByText("From previous days")).toBeOnTheScreen();
    expect(screen.getByText("Water plants")).toBeOnTheScreen();
    expect(screen.queryByTestId("routines.today.previous.badge")).toBeNull();
    expect(screen.queryByTestId("routines.today.previous.seeAll")).toBeNull();
  });

  it("SHOULD show the danger count pill AND the See all link with the total (spec 179)", () => {
    const vm = setup({
      previous: [row({ name: "Water plants" })],
      previousBadge: { count: 2, label: "2 overdue of yours" },
      previousSeeAll: "See all (7)",
    });

    expect(screen.getByLabelText("2 overdue of yours")).toBeOnTheScreen();
    expect(
      screen.getByTestId("routines.today.previous.badge"),
    ).toBeOnTheScreen();

    fireEvent.press(screen.getByTestId("routines.today.previous.seeAll"));

    expect(screen.getByText("See all (7)")).toBeOnTheScreen();
    expect(vm.onSeeAllOverdue).toHaveBeenCalledTimes(1);
  });

  it("SHOULD show the future banner AND the week goal", () => {
    setup({
      banner: true,
      isToday: false,
      weekGoals: [row({ name: "Run", taskId: "t-9" })],
    });

    expect(screen.getByTestId("routines.today.banner")).toBeOnTheScreen();
    expect(screen.getByTestId("routines.today.week-goal")).toBeOnTheScreen();
  });

  it("SHOULD mark the next occurrence ahead WHEN there is one", () => {
    const item = {
      dueDate: "2026-12-22",
      label: "Tue 22 · Any time",
      name: "Water",
      readOnly: false,
      routineColor: "#0E6B4F",
      routineIcon: "home",
      taskId: "t-5",
    };
    const vm = setup({
      next: [item],
      nextOpen: true,
      nextTitle: "Next days · 1",
    });

    if (breakpoint === "compact") {
      fireEvent.press(screen.getByTestId("routines.today.next-toggle"));
      expect(vm.onToggleNext).toHaveBeenCalled();
    }

    fireEvent.press(
      screen.getByTestId("routines.today.next-do-now.t-5.2026-12-22"),
    );

    expect(vm.onDoNow).toHaveBeenCalledWith(item);
  });

  it("SHOULD show the owner chips WHEN there is more than one owner", () => {
    setup({
      chips: [
        {
          id: "all",
          label: "All",
          testID: "routines.today.chip-all",
          value: "ALL",
        },
      ],
    });

    expect(screen.getByTestId("routines.today.owner-chips")).toBeOnTheScreen();
  });

  it("SHOULD open the done section by the width until the user toggles it", () => {
    const vm = setup({
      done: [row({ marked: true, state: "DONE" })],
      doneOpen: undefined,
    });

    fireEvent.press(screen.getByTestId("routines.today.done-toggle"));

    expect(vm.onToggleDone).toHaveBeenCalledWith(breakpoint !== "compact");
  });
});
