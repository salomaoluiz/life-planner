import { groupRoutineOverdue } from "@domain/services/routine/groupRoutineOverdue";
import {
  buildOverdue,
  OVERDUE_ME,
  OVERDUE_SAM,
  overdueItem,
} from "@domain/services/routine/routineOverdueFixtures";
import routineTestIds from "@screens/Routine/testIds";

import { RoutineOverdueVM } from "../hooks";
import {
  OverdueContext,
  toAlertUI,
  toGroupUI,
  toMissedUI,
  toOverdueRowUI,
} from "../models/RoutineOverdueUIModel";

const t = ((key: string, params?: Record<string, unknown>) =>
  params ? `${key} ${JSON.stringify(params)}` : key) as never;

// A view model like the real one, built from the pure pieces, so the views render real rows.
export function overdueVm(
  overrides: Partial<RoutineOverdueVM> = {},
  overdue = sampleOverdue(),
): RoutineOverdueVM {
  const clock = { minutes: 600, today: "2026-12-24" };
  const ctx: OverdueContext = {
    clock,
    languageTag: "en-US",
    meId: OVERDUE_ME,
    members: new Map([
      [OVERDUE_ME, { name: "Me" }],
      [OVERDUE_SAM, { name: "Sam" }],
    ]),
    overdue,
    t,
  };
  const grouped = groupRoutineOverdue({
    clock,
    filterRoutineIds: [],
    meId: OVERDUE_ME,
    overdue,
    person: "all",
  });

  return {
    alerts: overdue.alerts.map((alert) => toAlertUI(alert, ctx)),
    chips: grouped.chips.map((chip) => ({
      label: `${chip.key} ${chip.count}`,
      testID: routineTestIds.overdue.chip(chip.key),
      value: chip.key,
    })),
    empty: grouped.total === 0,
    errorKey: undefined,
    filter: {
      label: "routines.overdue.filter.routinesAll",
      onApply: jest.fn(),
      onChange: jest.fn(),
      onClose: jest.fn(),
      onOpen: jest.fn(),
      open: false,
      options: [],
      selected: [],
    },
    groups: grouped.groups.map((group) => ({
      ...toGroupUI(group, ctx),
      rows: group.items.map((item) =>
        toOverdueRowUI(item, overdue.alerts, ctx),
      ),
    })),
    hasFilter: false,
    isLoading: false,
    meId: OVERDUE_ME,
    missed: grouped.missed.map((group) => toMissedUI(group, ctx)),
    missedCount: grouped.missedCount,
    missedOpen: undefined,
    mutations: {
      dismissToast: jest.fn(),
      markDone: jest.fn(),
      notify: jest.fn(),
      toast: null,
      undo: jest.fn(),
    },
    onBack: jest.fn(),
    onChangeOwner: jest.fn(),
    onComments: jest.fn(),
    onDoNow: jest.fn(),
    onMarkBy: jest.fn(),
    onMarkDoneMissed: jest.fn(),
    onOpenAlertTask: jest.fn(),
    onOpenTask: jest.fn(),
    onOwnerChange: jest.fn(),
    onPersonChange: jest.fn(),
    onRetry: jest.fn(),
    onSeeWeek: jest.fn(),
    onSkip: jest.fn(),
    onSkipAll: jest.fn(),
    onToggleMissed: jest.fn(),
    onViewHistory: jest.fn(),
    ownerChips: [],
    ownerFilter: "ALL",
    person: "all",
    ruleBody: "rule body",
    ruleSpecial: "rule special",
    today: "2026-12-24",
    ...overrides,
  } as unknown as RoutineOverdueVM;
}

export function sampleOverdue() {
  return buildOverdue({
    alerts: [
      {
        count: 3,
        dueDates: ["2026-12-16", "2026-12-18"],
        routineId: "routine-family",
        taskId: "sam-task",
        taskName: "Trash",
        userId: OVERDUE_SAM,
      },
    ],
    missed: [
      overdueItem("dishes", "2026-12-21", { state: "MISSED" }),
      overdueItem("dishes", "2026-12-22", { state: "MISSED" }),
      overdueItem("walk", "2026-12-20", { state: "MISSED" }),
    ],
    overdue: [
      overdueItem("mine", "2026-12-20", {
        missedBy: "DAYS_LIMIT",
        missedOn: "2026-12-27",
        name: "Water filter",
      }),
      overdueItem("sam-task", "2026-12-22", {
        missedBy: "NEXT_OCCURRENCE",
        missedOn: "2026-12-25",
        name: "Trash",
        ownerUserId: OVERDUE_SAM,
      }),
    ],
  });
}
