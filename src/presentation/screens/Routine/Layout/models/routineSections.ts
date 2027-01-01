import { TranslationKeys } from "@presentation/i18n/types";
import routineTestIds from "@screens/Routine/testIds";

export type RoutineSection =
  | "balance"
  | "maintenance"
  | "points"
  | "routines"
  | "summary"
  | "today"
  | "week";

export interface RoutineSectionItem {
  icon: string;
  labelKey: TranslationKeys;
  path: string;
  // Spec 176 FR 13: hidden for a user who belongs to no family (see `useVisibleRoutineSections`).
  requiresFamily?: boolean;
  section: RoutineSection;
  testID: string;
}

// Spec 173 FR 29 and spec 174 FR 30: Routines is a module with sections like Finances, Investments, Stock and Trips.
// "Today" is first and the landing of the module; spec 178 adds "Week" (everyone) right after it; spec 176 adds "Split" (families only). Order = menu and picker order.
export const ROUTINE_SECTIONS: readonly RoutineSectionItem[] = [
  {
    icon: "calendar-check",
    labelKey: "routines.sections.today",
    path: "/routines/today",
    section: "today",
    testID: routineTestIds.nav.railItemToday,
  },
  {
    icon: "calendar-week",
    labelKey: "routines.sections.week",
    path: "/routines/week",
    section: "week",
    testID: routineTestIds.nav.railItemWeek,
  },
  {
    icon: "repeat",
    labelKey: "routines.sections.routines",
    path: "/routines",
    section: "routines",
    testID: routineTestIds.nav.railItem,
  },
  // Spec 185: the tasks flagged as maintenance with their last and next time, right after the routines list.
  {
    icon: "wrench-clock",
    labelKey: "routines.sections.maintenance",
    path: "/routines/maintenance",
    section: "maintenance",
    testID: routineTestIds.nav.railItemMaintenance,
  },
  {
    icon: "scale-balance",
    labelKey: "routines.sections.balance",
    path: "/routines/balance",
    requiresFamily: true,
    section: "balance",
    testID: routineTestIds.nav.railItemBalance,
  },
  // Spec 183: the per-person summary and the weekly / monthly report, for every user (a personal-only user sees only
  // themself).
  {
    icon: "chart-box-outline",
    labelKey: "routines.sections.summary",
    path: "/routines/summary",
    section: "summary",
    testID: routineTestIds.nav.railItemSummary,
  },
  // Spec 189 FR 22: points and rewards between adults, last; only for users with a family (as Split).
  {
    icon: "star-circle-outline",
    labelKey: "routines.sections.points",
    path: "/routines/points",
    requiresFamily: true,
    section: "points",
    testID: routineTestIds.nav.railItemPoints,
  },
];

const OVERDUE_PATH = "/routines/overdue";

// The longest path wins: `/routines/today` is Today; the list and the detail of a routine (`/routines/detail/<id>`)
// belong to the Routines section.
export function getRoutineSection(pathname: string): RoutineSection {
  // Spec 179: Overdue is not a section; it opens from Today ("See all") and keeps Today highlighted on the rail.
  if (pathname === OVERDUE_PATH || pathname.startsWith(`${OVERDUE_PATH}/`)) {
    return "today";
  }

  const match = [...ROUTINE_SECTIONS]
    .sort((a, b) => b.path.length - a.path.length)
    .find(
      (item) => pathname === item.path || pathname.startsWith(`${item.path}/`),
    );

  return match?.section ?? "routines";
}

export function getRoutineSectionPath(section: RoutineSection): string {
  const item = ROUTINE_SECTIONS.find(
    (candidate) => candidate.section === section,
  );

  return item ? item.path : "/routines";
}
