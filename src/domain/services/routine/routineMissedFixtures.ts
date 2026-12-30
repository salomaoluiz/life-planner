import { RoutineFrequencyKind } from "@domain/entities/routine/RoutineEntities";

// Keep in step with the back MissedRule fixtures (`MISSED_CASES`): the same cases expressed with `missedOn`.
export interface MissedFixture {
  dueDate: string;
  expectedBy: "DAYS_LIMIT" | "NEXT_OCCURRENCE" | null;
  frequencyKind: RoutineFrequencyKind;
  missed: boolean;
  missedOn: null | string;
  name: string;
  today: string;
}

export const MISSED_FIXTURES: MissedFixture[] = [
  {
    dueDate: "2026-12-22",
    expectedBy: "NEXT_OCCURRENCE",
    frequencyKind: "INTERVAL",
    missed: true,
    missedOn: "2026-12-23",
    name: "daily due yesterday is missed today",
    today: "2026-12-23",
  },
  {
    dueDate: "2026-12-22",
    expectedBy: "NEXT_OCCURRENCE",
    frequencyKind: "INTERVAL",
    missed: false,
    missedOn: "2026-12-23",
    name: "daily due yesterday is not missed yesterday itself",
    today: "2026-12-22",
  },
  {
    dueDate: "2026-12-21",
    expectedBy: "DAYS_LIMIT",
    frequencyKind: "INTERVAL",
    missed: false,
    missedOn: "2026-12-28",
    name: "weekly Monday due is not missed on Wednesday",
    today: "2026-12-23",
  },
  {
    dueDate: "2026-12-21",
    expectedBy: "DAYS_LIMIT",
    frequencyKind: "INTERVAL",
    missed: true,
    missedOn: "2026-12-28",
    name: "weekly Monday due is missed next Monday",
    today: "2026-12-28",
  },
  {
    dueDate: "2026-12-22",
    expectedBy: "NEXT_OCCURRENCE",
    frequencyKind: "INTERVAL",
    missed: true,
    missedOn: "2026-12-25",
    name: "every 3 days due Tuesday is missed Friday",
    today: "2026-12-25",
  },
  {
    dueDate: "2026-12-22",
    expectedBy: "DAYS_LIMIT",
    frequencyKind: "INTERVAL",
    missed: false,
    missedOn: "2026-12-29",
    name: "endDate before the next due date is not missed before 7 days",
    today: "2026-12-28",
  },
  {
    dueDate: "2026-01-01",
    expectedBy: null,
    frequencyKind: "ONCE",
    missed: false,
    missedOn: null,
    name: "ONCE is never missed",
    today: "2027-02-05",
  },
  {
    dueDate: "2026-12-14",
    expectedBy: null,
    frequencyKind: "TIMES_PER_WEEK",
    missed: false,
    missedOn: null,
    name: "TIMES_PER_WEEK is never missed",
    today: "2026-12-28",
  },
];
