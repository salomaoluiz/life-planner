import { TranslationKeys } from "@presentation/i18n/types";
import routineTestIds from "@screens/Routine/testIds";

export type RoutineSection = "routines" | "today";

export interface RoutineSectionItem {
  icon: string;
  labelKey: TranslationKeys;
  path: string;
  section: RoutineSection;
  testID: string;
}

// Spec 173 FR 29 and spec 174 FR 30: Routines is a module with sections like Finances, Investments, Stock and Trips.
// "Today" is first and the landing of the module. Order = menu and picker order.
export const ROUTINE_SECTIONS: readonly RoutineSectionItem[] = [
  {
    icon: "calendar-check",
    labelKey: "routines.sections.today",
    path: "/routines/today",
    section: "today",
    testID: routineTestIds.nav.railItemToday,
  },
  {
    icon: "repeat",
    labelKey: "routines.sections.routines",
    path: "/routines",
    section: "routines",
    testID: routineTestIds.nav.railItem,
  },
];

// The longest path wins: `/routines/today` is Today; the list and the detail of a routine (`/routines/detail/<id>`)
// belong to the Routines section.
export function getRoutineSection(pathname: string): RoutineSection {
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
