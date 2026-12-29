import { fireEvent, render, screen, within } from "@tests";

import {
  buildOverdue,
  OVERDUE_SAM,
  overdueItem,
} from "@domain/services/routine/routineOverdueFixtures";
import enUS from "@presentation/i18n/translations/en-US";
import ptBR from "@presentation/i18n/translations/pt-BR";

import Overdue from "./";
import { RoutineOverdueVM, useRoutineOverdueViewModel } from "./hooks";
import { overdueVm } from "./mocks/overdue.mocks";

jest.mock("./hooks");
jest.mock(
  "react-native-safe-area-context",
  () => jest.requireActual("react-native-safe-area-context/jest/mock").default,
);
jest.mock("@presentation/i18n", () => ({
  useLocaleTag: () => "en-US",
  useTranslation: () => ({
    t: (key: string, params?: Record<string, unknown>) =>
      params ? `${key} ${JSON.stringify(params)}` : key,
  }),
}));

function setBreakpoint(value: "compact" | "expanded" | "medium") {
  jest.requireMock("@presentation/theme").useBreakpoint.mockReturnValue(value);
}

function setup(
  breakpoint: "compact" | "expanded",
  vm: RoutineOverdueVM = overdueVm(),
) {
  setBreakpoint(breakpoint);
  jest.mocked(useRoutineOverdueViewModel).mockReturnValue(vm);
  render(<Overdue />);

  return vm;
}

beforeEach(() => jest.clearAllMocks());

describe("Wide", () => {
  it("SHOULD render the groups, the rows with their actions, the alert AND the rule card", () => {
    setup("expanded");

    expect(screen.getByTestId("routines.overdue.screen")).toBeTruthy();
    expect(screen.getByTestId("routines.overdue.group.user-me")).toBeTruthy();
    expect(
      screen.getByTestId(`routines.overdue.group.${OVERDUE_SAM}`),
    ).toBeTruthy();
    expect(
      screen.getByTestId("routines.overdue.item.mine.2026-12-20.doNow"),
    ).toBeTruthy();
    expect(
      screen.getByTestId("routines.overdue.item.mine.2026-12-20.skip"),
    ).toBeTruthy();
    expect(
      screen.getByTestId("routines.overdue.item.mine.2026-12-20.menu"),
    ).toBeTruthy();
    expect(
      screen.getByTestId(`routines.overdue.alert.sam-task.${OVERDUE_SAM}`),
    ).toBeTruthy();
    expect(screen.getByTestId("routines.overdue.rule")).toBeTruthy();
    expect(screen.getByTestId("routines.overdue.chips")).toBeTruthy();
  });

  it("SHOULD mark done, skip AND open the week from the buttons", () => {
    const vm = setup("expanded");

    fireEvent.press(
      screen.getByTestId("routines.overdue.item.mine.2026-12-20.doNow"),
    );
    fireEvent.press(
      screen.getByTestId("routines.overdue.item.mine.2026-12-20.skip"),
    );
    fireEvent.press(
      screen.getByTestId(`routines.overdue.alert.sam-task.${OVERDUE_SAM}.week`),
    );

    expect(vm.onDoNow).toHaveBeenCalledWith(
      expect.objectContaining({ taskId: "mine" }),
    );
    expect(vm.onSkip).toHaveBeenCalledTimes(1);
    expect(vm.onSeeWeek).toHaveBeenCalledTimes(1);
  });

  it("SHOULD show the missed section open: one with Skip and Mark done, many with Skip all", () => {
    const vm = setup("expanded");

    expect(screen.getByTestId("routines.overdue.missed.toggle")).toBeTruthy();
    expect(
      screen.getByTestId("routines.overdue.missed.walk.2026-12-20.skip"),
    ).toBeTruthy();
    fireEvent.press(
      screen.getByTestId("routines.overdue.missed.walk.2026-12-20.markDone"),
    );
    fireEvent.press(
      screen.getByTestId("routines.overdue.missed.dishes.skipAll"),
    );

    expect(vm.onMarkDoneMissed).toHaveBeenCalledTimes(1);
    expect(vm.onSkipAll).toHaveBeenCalledWith(
      expect.objectContaining({ taskId: "dishes" }),
    );
  });

  it("SHOULD fold the missed section WHEN the toggle says so", () => {
    const vm = setup("expanded", overdueVm({ missedOpen: false }));

    expect(
      screen.queryByTestId("routines.overdue.missed.walk.skipAll"),
    ).toBeNull();
    expect(
      screen.queryByTestId("routines.overdue.missed.walk.2026-12-20"),
    ).toBeNull();

    fireEvent.press(screen.getByTestId("routines.overdue.missed.toggle"));

    expect(vm.onToggleMissed).toHaveBeenCalledWith(false);
  });

  it("SHOULD show the empty card WHEN nothing is overdue, with no missed section WHEN none was missed", () => {
    setup("expanded", overdueVm({}, buildOverdue()));

    expect(screen.getByTestId("routines.overdue.empty")).toBeTruthy();
    expect(screen.queryByTestId("routines.overdue.missed.toggle")).toBeNull();
  });

  it("SHOULD show the empty card AND still the missed section WHEN only missed ones remain", () => {
    setup(
      "expanded",
      overdueVm(
        {},
        buildOverdue({
          missed: [overdueItem("walk", "2026-12-20", { state: "MISSED" })],
        }),
      ),
    );

    expect(screen.getByTestId("routines.overdue.empty")).toBeTruthy();
    expect(screen.getByTestId("routines.overdue.missed.toggle")).toBeTruthy();
  });

  it("SHOULD show the loading skeleton AND the error with retry", () => {
    setup("expanded", overdueVm({ isLoading: true }));
    expect(screen.getByTestId("routines.overdue.loading")).toBeTruthy();
    screen.unmount();

    setup("expanded", overdueVm({ errorKey: "routines.overdue.errorLoad" }));

    expect(screen.getByTestId("routines.overdue.error")).toBeTruthy();
    expect(screen.getByText("routines.overdue.errorLoad")).toBeTruthy();
  });

  it("SHOULD open the task of an alert from its button", () => {
    const vm = setup("expanded");

    fireEvent.press(
      screen.getByTestId(`routines.overdue.alert.sam-task.${OVERDUE_SAM}.open`),
    );

    expect(vm.onOpenAlertTask).toHaveBeenCalledWith(
      expect.objectContaining({ taskId: "sam-task" }),
    );
  });

  it("SHOULD show the owner chips with a divider AND choose an owner", () => {
    const vm = setup(
      "expanded",
      overdueVm({
        ownerChips: [
          { label: "All", testID: "routines.overdue.owner-all", value: "ALL" },
          { label: "Home", testID: "routines.overdue.owner.f-1", value: "f-1" },
        ],
      }),
    );

    fireEvent.press(screen.getByTestId("routines.overdue.owner.f-1"));

    expect(vm.onOwnerChange).toHaveBeenCalledWith("f-1");
  });

  it("SHOULD show a neutral group for the tasks with no fixed owner", () => {
    setup(
      "expanded",
      overdueVm(
        {},
        buildOverdue({
          overdue: [overdueItem("nobody", "2026-12-22", { ownerUserId: null })],
        }),
      ),
    );

    expect(
      screen.getByTestId("routines.overdue.group.unassigned"),
    ).toBeTruthy();
  });

  it("SHOULD choose a person chip", () => {
    const vm = setup("expanded");
    const chips = screen.getByTestId("routines.overdue.chips");

    fireEvent.press(within(chips).getByTestId("routines.overdue.chip.mine"));

    expect(vm.onPersonChange).toHaveBeenCalledWith("mine");
  });
});

describe("Compact", () => {
  it("SHOULD render the header, the groups with the short tag AND the folded missed section", () => {
    setup("compact");

    expect(screen.getByTestId("routines.overdue.back")).toBeTruthy();
    expect(
      screen.getByTestId("routines.overdue.item.mine.2026-12-20.doNow"),
    ).toBeTruthy();
    expect(
      screen.getByText(/routines.overdue.deadlineShort.days/),
    ).toBeTruthy();
    expect(screen.getByTestId("routines.overdue.missed.toggle")).toBeTruthy();
    expect(
      screen.queryByTestId("routines.overdue.missed.walk.2026-12-20"),
    ).toBeNull();
  });

  it("SHOULD open the missed section WHEN toggled open", () => {
    setup("compact", overdueVm({ missedOpen: true }));

    expect(
      screen.getByTestId("routines.overdue.missed.walk.2026-12-20"),
    ).toBeTruthy();
    expect(
      screen.getByTestId("routines.overdue.missed.dishes.skipAll"),
    ).toBeTruthy();
  });

  it("SHOULD give the alert only the week button", () => {
    setup("compact");

    expect(
      screen.getByTestId(`routines.overdue.alert.sam-task.${OVERDUE_SAM}.week`),
    ).toBeTruthy();
    expect(
      screen.queryByTestId(
        `routines.overdue.alert.sam-task.${OVERDUE_SAM}.open`,
      ),
    ).toBeNull();
  });

  it("SHOULD show the empty card WHEN nothing is overdue", () => {
    setup("compact", overdueVm({}, buildOverdue()));

    expect(screen.getByTestId("routines.overdue.empty")).toBeTruthy();
  });

  it("SHOULD show a neutral group for the tasks with no fixed owner", () => {
    setup(
      "compact",
      overdueVm(
        {},
        buildOverdue({
          overdue: [overdueItem("nobody", "2026-12-22", { ownerUserId: null })],
        }),
      ),
    );

    expect(
      screen.getByTestId("routines.overdue.group.unassigned"),
    ).toBeTruthy();
  });

  it("SHOULD go back", () => {
    const vm = setup("compact");

    fireEvent.press(screen.getByTestId("routines.overdue.back"));

    expect(vm.onBack).toHaveBeenCalledTimes(1);
  });
});

it("SHOULD have every overdue key in both locales", () => {
  const keys = ["title", "subtitle", "doNow", "markDone", "skipAll", "back"];

  keys.forEach((key) => {
    expect(
      (enUS.translation.routines.overdue as Record<string, unknown>)[key],
    ).toBeTruthy();
    expect(
      (ptBR.translation.routines.overdue as Record<string, unknown>)[key],
    ).toBeTruthy();
  });
});
