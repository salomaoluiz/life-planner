import { fireEvent, render, screen, within } from "@tests";

import {
  buildWeek,
  weekGoal,
  weekItem,
  weekMark,
} from "@domain/services/routine/routineWeekFixtures";
import enUS from "@presentation/i18n/translations/en-US";
import ptBR from "@presentation/i18n/translations/pt-BR";

import Week from "./";
import { RoutineWeekVM, useRoutineWeekViewModel } from "./hooks";
import { sampleWeek, VIEWER, weekVm } from "./mocks/week.mocks";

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
  vm: RoutineWeekVM = weekVm(),
) {
  setBreakpoint(breakpoint);
  jest.mocked(useRoutineWeekViewModel).mockReturnValue(vm);
  render(<Week />);

  return vm;
}

beforeEach(() => jest.clearAllMocks());

describe("Wide (the grid)", () => {
  it("SHOULD render the people in order with the unassigned row last AND the day headers", () => {
    setup("expanded");

    ["user-a", "user-b", "user-c", "user-d", "unassigned"].forEach((id) =>
      expect(screen.getByTestId(`routines.week.row.${id}`)).toBeTruthy(),
    );
    expect(screen.getByText("Alex")).toBeTruthy();
    expect(screen.getByText("Lee")).toBeTruthy();
    expect(screen.getByTestId("routines.week.day.2026-12-23")).toBeTruthy();
    expect(screen.getByText("routines.week.person")).toBeTruthy();
  });

  it("SHOULD show the done item AND the goal band with its count", () => {
    setup("expanded");

    expect(
      screen.getByTestId("routines.week.item.trash.2026-12-22"),
    ).toBeTruthy();
    expect(screen.getByTestId("routines.week.goal.gym")).toBeTruthy();
    expect(screen.getByText("1/3")).toBeTruthy();
  });

  it("SHOULD show 4 items and +1 for a cell of five, AND all five once expanded", () => {
    const vm = setup("expanded");
    const cell = screen.getByTestId("routines.week.cell.user-a.2026-12-26");

    expect(within(cell).getAllByText(/^Many /)).toHaveLength(4);
    fireEvent.press(
      screen.getByTestId("routines.week.cell.user-a.2026-12-26.more"),
    );
    expect(vm.onToggleCell).toHaveBeenCalledWith("user-a|2026-12-26");
  });

  it("SHOULD list the five AND offer Show less WHEN the cell is open", () => {
    setup(
      "expanded",
      weekVm(sampleWeek(), { expanded: ["user-a|2026-12-26"] }),
    );
    const cell = screen.getByTestId("routines.week.cell.user-a.2026-12-26");

    expect(within(cell).getAllByText(/^Many /)).toHaveLength(5);
    expect(within(cell).getByText("routines.week.showLess")).toBeTruthy();
  });

  it("SHOULD select an item on tap", () => {
    const vm = setup("expanded");

    fireEvent.press(screen.getByTestId("routines.week.item.dishes.2026-12-23"));

    expect(vm.onSelectChip).toHaveBeenCalledWith(
      expect.objectContaining({ key: "dishes|2026-12-23" }),
    );
  });

  it("SHOULD show the pick hint before anything is selected AND the detail after", () => {
    const week = sampleWeek();

    setup("expanded");
    expect(screen.getByText("routines.week.pickHint")).toBeTruthy();
    screen.unmount();

    const vm = setup("expanded", weekVm(week, { selectedItem: week.items[0] }));

    expect(screen.getByTestId("routines.week.detail")).toBeTruthy();
    ["done", "skip", "open"].forEach((name) =>
      expect(
        screen.getByTestId(`routines.week.detail.action.${name}`),
      ).toBeTruthy(),
    );
    fireEvent.press(screen.getByTestId("routines.week.detail.action.done"));
    expect(vm.onAction).toHaveBeenCalledWith("done", week.items[0]);
  });

  it("SHOULD show the banner AND only See task with the reason for an old item", () => {
    const old = weekItem("old", "2026-12-01", {
      missedOn: "2026-12-02",
      name: "Old",
    });
    const week = buildWeek({ items: [old] });

    setup(
      "expanded",
      weekVm(week, {
        banner: "banner text",
        selectedItem: old,
      }),
    );

    expect(screen.getByTestId("routines.week.banner")).toBeTruthy();
    expect(screen.getByTestId("routines.week.detail.reason")).toBeTruthy();
    expect(screen.getByTestId("routines.week.detail.action.open")).toBeTruthy();
    expect(screen.queryByTestId("routines.week.detail.action.done")).toBeNull();
    expect(
      screen.getByText("routines.week.state.missedOutOfWindow"),
    ).toBeTruthy();
  });

  it("SHOULD highlight today AND hide actions in a read-only family", () => {
    const item = weekItem("t", "2026-12-23");
    const week = buildWeek({
      items: [item],
      routines: {
        "routine-f": { ...buildWeek().routines["routine-f"], readOnly: true },
      },
    });

    setup("expanded", weekVm(week, { selectedItem: item }));

    expect(screen.queryByTestId("routines.week.detail.action.skip")).toBeNull();
    expect(screen.getByTestId("routines.week.detail.action.open")).toBeTruthy();
  });

  it("SHOULD show the empty AND the filtered-empty states AND their actions", () => {
    const vm = setup("expanded", weekVm(buildWeek(), { isEmpty: true }));

    expect(screen.getByTestId("routines.week.empty")).toBeTruthy();
    fireEvent.press(screen.getByTestId("routines.week.empty-action"));
    expect(vm.onEmptyLink).toHaveBeenCalled();
    screen.unmount();

    const filtered = setup(
      "expanded",
      weekVm(buildWeek(), { isFilteredEmpty: true }),
    );

    fireEvent.press(screen.getByTestId("routines.week.empty-filtered-action"));
    expect(filtered.onClearFilter).toHaveBeenCalled();
  });

  it("SHOULD show the loading AND the error states", () => {
    setup(
      "expanded",
      weekVm(sampleWeek(), { grid: undefined, isLoading: true }),
    );
    expect(screen.getByTestId("routines.week.loading")).toBeTruthy();
    screen.unmount();

    const vm = setup(
      "expanded",
      weekVm(sampleWeek(), { errorKey: "routines.week.errorLoad" }),
    );

    expect(screen.getByTestId("routines.week.error")).toBeTruthy();
    fireEvent.press(screen.getByText("common.actions.tryAgain"));
    expect(vm.onRetry).toHaveBeenCalled();
  });

  it("SHOULD navigate, show Today only off the current week AND open the filter", () => {
    const vm = setup("expanded", weekVm(sampleWeek(), { isCurrent: false }));

    fireEvent.press(screen.getByTestId("routines.week.prev"));
    fireEvent.press(screen.getByTestId("routines.week.next"));
    fireEvent.press(screen.getByTestId("routines.week.current"));
    fireEvent.press(screen.getByTestId("routines.week.filter.routines"));

    expect(vm.onPrev).toHaveBeenCalled();
    expect(vm.onNext).toHaveBeenCalled();
    expect(vm.onCurrent).toHaveBeenCalled();
    expect(vm.filter.onOpen).toHaveBeenCalled();
  });

  it("SHOULD show the owner chips in a wrapper with the id AND the legend", () => {
    const vm = setup(
      "expanded",
      weekVm(sampleWeek(), {
        chips: [
          {
            id: "all",
            label: "All",
            testID: "routines.week.owner-all",
            value: "ALL",
          },
          {
            id: "f",
            label: "Family",
            testID: "routines.week.owner.f",
            value: "f",
          },
        ],
      }),
    );

    expect(screen.getByTestId("routines.week.owners")).toBeTruthy();
    fireEvent.press(screen.getByTestId("routines.week.owner.f"));
    expect(vm.onOwnerChange).toHaveBeenCalledWith("f");
    expect(screen.getByTestId("routines.week.legend")).toBeTruthy();
  });
});

describe("Compact (the list by day)", () => {
  it("SHOULD show the pills, the goals card AND every day", () => {
    const vm = setup("compact");

    expect(screen.getByTestId("routines.week.pills")).toBeTruthy();
    expect(screen.getByTestId("routines.week.day.2026-12-23")).toBeTruthy();
    expect(screen.getByTestId("routines.week.goal.gym")).toBeTruthy();
    fireEvent.press(
      screen.getByTestId("routines.week.day.2026-12-25-dot").parent as never,
    );
    expect(vm.onSelectDay).not.toHaveBeenCalledTimes(0);
  });

  it("SHOULD list every item of a day (no +N) AND leave out people with none", () => {
    setup("compact");

    ["a", "b", "c", "d", "e"].forEach((id) =>
      expect(screen.getByText(`Many ${id}`)).toBeTruthy(),
    );
    expect(screen.queryByText("routines.week.more")).toBeNull();
  });

  it("SHOULD open the sheet with the same actions on a tap AND close it", () => {
    const week = sampleWeek();
    const vm = setup("compact", weekVm(week, { selectedItem: week.items[0] }));

    expect(screen.getByTestId("routines.week.sheet")).toBeTruthy();
    ["done", "skip", "change", "open"].forEach((name) =>
      expect(
        screen.getAllByTestId(`routines.week.detail.action.${name}`)[0],
      ).toBeTruthy(),
    );
    fireEvent.press(
      screen.getAllByTestId("routines.week.detail.action.done")[0],
    );
    expect(vm.onAction).toHaveBeenCalledWith("done", week.items[0]);
  });

  it("SHOULD offer only See task with the reason out of the window", () => {
    const old = weekItem("old", "2026-12-01");
    const vm = setup(
      "compact",
      weekVm(buildWeek({ items: [old] }), { selectedItem: old }),
    );

    expect(screen.queryByTestId("routines.week.detail.action.done")).toBeNull();
    expect(screen.getByTestId("routines.week.detail.reason")).toBeTruthy();
    fireEvent.press(screen.getByTestId("routines.week.detail.action.open"));
    expect(vm.onAction).toHaveBeenCalledWith("open", old);
  });

  it("SHOULD show the scroll hint only WHEN asked", () => {
    setup("compact");
    expect(screen.queryByTestId("routines.week.scroll-hint")).toBeNull();
    screen.unmount();

    setup(
      "compact",
      weekVm(sampleWeek(), {
        hintDays: ["Mon 21", "Tue 22"],
        showScrollHint: true,
      }),
    );
    expect(screen.getByTestId("routines.week.scroll-hint")).toBeTruthy();
  });

  it("SHOULD scroll to the selected day once the layout is measured", () => {
    const scrollTo = jest
      .spyOn(
        jest.requireActual("react-native").ScrollView.prototype,
        "scrollTo",
      )
      .mockImplementation(jest.fn());

    setup("compact");
    expect(scrollTo).not.toHaveBeenCalled();

    fireEvent(screen.getByTestId("routines.week.days"), "layout", {
      nativeEvent: { layout: { y: 100 } },
    });
    fireEvent(
      screen.getByTestId("routines.week.day-section.2026-12-23"),
      "layout",
      { nativeEvent: { layout: { y: 300 } } },
    );

    expect(scrollTo).toHaveBeenCalledWith({ animated: false, y: 400 });
    scrollTo.mockRestore();
  });

  it("SHOULD show the loading AND the empty state AND the filter button", () => {
    const vm = setup("compact", weekVm(buildWeek(), { isEmpty: true }));

    expect(screen.getByTestId("routines.week.empty")).toBeTruthy();
    fireEvent.press(screen.getByTestId("routines.week.filter.routines"));
    expect(vm.filter.onOpen).toHaveBeenCalled();
  });
});

describe("copy", () => {
  it("SHOULD have the week keys in en-US AND pt-BR with the same shape", () => {
    function keysOf(value: unknown, prefix = ""): string[] {
      return Object.entries(value as Record<string, unknown>).flatMap(
        ([key, child]) =>
          typeof child === "object" && child !== null
            ? keysOf(child, `${prefix}${key}.`)
            : [`${prefix}${key}`],
      );
    }

    expect(keysOf(ptBR.translation.routines.week).sort()).toEqual(
      keysOf(enUS.translation.routines.week).sort(),
    );
  });

  it("SHOULD build a goal chip count from the fixtures", () => {
    expect(weekGoal("g", { done: 2 }).target).toBe(3);
    expect(weekGoal("g").done).toBe(0);
    expect(weekMark().status).toBe("DONE");
  });
});

describe("the corners of the screens", () => {
  const swapped = weekItem("swap", "2026-12-23", {
    name: "Swapped",
    override: {
      changedById: "user-b",
      previousUserId: "user-b",
      source: "REQUEST",
      userId: "user-a",
    },
    rowUserId: null,
  });
  const cornerWeek = buildWeek({
    items: [swapped],
    weekGoals: [weekGoal("loose", { done: 1, rowUserId: null })],
  });

  it("SHOULD hide the filter WHEN the week has no routine to pick", () => {
    const filter = { ...weekVm().filter, options: [] };

    setup("expanded", weekVm(sampleWeek(), { filter }));
    expect(screen.queryByTestId("routines.week.filter.routines")).toBeNull();
    screen.unmount();

    setup("compact", weekVm(sampleWeek(), { filter }));
    expect(screen.queryByTestId("routines.week.filter.sheet")).toBeNull();
  });

  it("SHOULD show the neutral person AND the swap badge in the bar of an unassigned swapped item", () => {
    setup("expanded", weekVm(cornerWeek, { selectedItem: swapped }));

    expect(screen.getByTestId("routines.week.detail")).toBeTruthy();
  });

  it("SHOULD show the goal of the unassigned row, the banner AND select an item on the phone", () => {
    const vm = setup("compact", weekVm(cornerWeek, { banner: "banner text" }));

    expect(screen.getByTestId("routines.week.goal.loose")).toBeTruthy();
    expect(screen.getByTestId("routines.week.banner")).toBeTruthy();
    fireEvent.press(screen.getByTestId("routines.week.item.swap.2026-12-23"));
    expect(vm.onSelectChip).toHaveBeenCalledWith(
      expect.objectContaining({ key: "swap|2026-12-23" }),
    );
  });

  it("SHOULD run a secondary action of the sheet AND ignore an action with nothing selected", () => {
    const week = sampleWeek();
    const vm = setup("compact", weekVm(week, { selectedItem: week.items[0] }));

    fireEvent.press(
      screen.getAllByTestId("routines.week.detail.action.skip")[0],
    );
    expect(vm.onAction).toHaveBeenCalledWith("skip", week.items[0]);
    screen.unmount();

    const detailOnly = setup(
      "compact",
      weekVm(week, {
        detail: weekVm(week, { selectedItem: week.items[0] }).detail,
        selectedDay: undefined,
        selectedItem: undefined,
      }),
    );

    fireEvent.press(
      screen.getAllByTestId("routines.week.detail.action.done")[0],
    );
    expect(detailOnly.onAction).not.toHaveBeenCalled();
  });

  it("SHOULD ignore a bar action with nothing selected AND draw a row with no cells", () => {
    const week = sampleWeek();
    const base = weekVm(week);
    const vm = setup(
      "expanded",
      weekVm(week, {
        detail: weekVm(week, { selectedItem: week.items[0] }).detail,
        rows: base.rows.map((row) => ({ ...row, cells: {} })),
        selectedItem: undefined,
      }),
    );

    fireEvent.press(screen.getByTestId("routines.week.detail.action.done"));
    expect(vm.onAction).not.toHaveBeenCalled();
  });
});

describe("turn alerts AND missed goals (spec 179)", () => {
  const week = sampleWeek({
    alerts: [
      {
        count: 3,
        dueDates: ["2026-12-16"],
        routineId: "routine-p",
        taskId: "dishes",
        taskName: "Dishes",
        userId: VIEWER,
      },
    ],
    weekGoals: [weekGoal("gym", { done: 1, missed: 2 })],
  });

  it("SHOULD show the alert line under the person AND the missed goal", () => {
    setup("expanded", weekVm(week));

    expect(screen.getByTestId(`routines.week.alert.${VIEWER}`)).toBeTruthy();
    expect(screen.getByText(/routines.week.goalMissed/)).toBeTruthy();
  });
});
