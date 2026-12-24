import { RoutineWeek } from "@domain/entities/routine/RoutineEntities";
import { groupRoutineWeek } from "@domain/services/routine/groupRoutineWeek";
import {
  buildWeek,
  VIEWER,
  WEEK_CLOCK,
  weekGoal,
  weekItem,
  weekMark,
} from "@domain/services/routine/routineWeekFixtures";
import { RoutineWeekVM } from "@screens/Routine/Week/hooks";
import {
  toDaySections,
  toDetailUI,
  toRowUI,
  WeekUIContext,
} from "@screens/Routine/Week/models/RoutineWeekUIModel";

export { VIEWER, WEEK_CLOCK };

// A translator that returns the key and its params, so a test reads what the screen asked for.
export function keyT(key: string, params?: Record<string, unknown>): string {
  return params ? `${key} ${JSON.stringify(params)}` : key;
}

// A week with something in every corner: rows of three kinds, a goal, a 5-item cell, a done and an old item.
export function sampleWeek(overrides: Partial<RoutineWeek> = {}): RoutineWeek {
  return buildWeek({
    items: [
      weekItem("dishes", "2026-12-23", { name: "Dishes" }),
      weekItem("trash", "2026-12-22", {
        mark: weekMark(),
        name: "Trash",
      }),
      weekItem("any", "2026-12-23", { name: "Any task", rowUserId: null }),
      weekItem("sam", "2026-12-24", { name: "Sam task", rowUserId: "user-b" }),
      ...["a", "b", "c", "d", "e"].map((id) =>
        weekItem(`many-${id}`, "2026-12-26", { name: `Many ${id}` }),
      ),
    ],
    weekGoals: [weekGoal("gym", { done: 1 })],
    ...overrides,
  });
}

export function weekVm(
  week: RoutineWeek = sampleWeek(),
  overrides: Partial<RoutineWeekVM> = {},
): RoutineWeekVM {
  const ctx: WeekUIContext = {
    clock: WEEK_CLOCK,
    languageTag: "en-US",
    meId: VIEWER,
    t: keyT as never,
    week,
  };
  const grid = groupRoutineWeek({
    clock: WEEK_CLOCK,
    filterRoutineIds: [],
    week,
  });
  const rows = grid.rows.map((row) => toRowUI(row, ctx));

  return {
    banner: undefined,
    canNext: true,
    canPrev: true,
    chips: [],
    daySections: toDaySections(grid.days, rows, ctx),
    detail: undefined,
    errorKey: undefined,
    expanded: [],
    filter: {
      label: "routines.week.filter.routinesAll",
      onApply: jest.fn(),
      onChange: jest.fn(),
      onClear: jest.fn(),
      onClose: jest.fn(),
      onOpen: jest.fn(),
      open: false,
      options: [
        {
          label: "House",
          testID: "routines.week.filter.routine-f",
          value: "routine-f",
        },
      ],
      selected: [],
    },
    grid,
    hintDays: [],
    isCurrent: true,
    isEmpty: false,
    isFilteredEmpty: false,
    isLoading: false,
    label: "21 to 27 Dec · this week",
    meId: VIEWER,
    mutations: {
      dismissToast: jest.fn(),
      markDone: jest.fn(),
      notify: jest.fn(),
      toast: null,
      undo: jest.fn(),
    },
    onAction: jest.fn(),
    onClearFilter: jest.fn(),
    onCloseDetail: jest.fn(),
    onCurrent: jest.fn(),
    onEmptyLink: jest.fn(),
    onNext: jest.fn(),
    onOwnerChange: jest.fn(),
    onPrev: jest.fn(),
    onRetry: jest.fn(),
    onSelectChip: jest.fn(),
    onSelectDay: jest.fn(),
    onToggleCell: jest.fn(),
    ownerFilter: "ALL",
    pills: grid.days.map((day, index) => ({
      accessibilityLabel: day.date,
      date: day.date,
      dot: "neutral" as const,
      number: String(Number(day.date.slice(8))),
      selected: day.isToday,
      testID: `routines.week.day.${day.date}`,
      weekday: `d${index}`,
    })),
    rows,
    scrollNonce: 0,
    selectedDay: "2026-12-23",
    selectedItem: undefined,
    selectedKey: undefined,
    showScrollHint: false,
    today: "2026-12-23",
    week: "2026-12-21",
    ...overrides,
    ...(overrides.detail === undefined && overrides.selectedItem
      ? { detail: toDetailUI(overrides.selectedItem, ctx) }
      : {}),
  } as unknown as RoutineWeekVM;
}
