import {
  ROUTINE_MARK_WINDOW_DAYS,
  RoutineOverdue,
  RoutineOverdueItem,
} from "@domain/entities/routine/RoutineEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";

import { RoutineClock, routineEffectiveState } from "./routineOccurrence";
import { addDays } from "./routineSchedule";

export const OVERDUE_UNASSIGNED = "unassigned";
export const OVERDUE_ALL = "all";
export const OVERDUE_MINE = "mine";

export interface GroupOverdueInput {
  clock: RoutineClock;
  filterRoutineIds: string[];
  meId: string;
  overdue: RoutineOverdue;
  person: string;
}

export interface OverdueChip {
  count: number;
  // `all`, `mine`, `unassigned` or a user id.
  key: string;
  kind: "all" | "mine" | "person" | "unassigned";
}

export interface OverdueGroup {
  items: RoutineOverdueItem[];
  // The user id of the group or `unassigned`.
  key: string;
}

export interface OverdueGrouped {
  chips: OverdueChip[];
  groups: OverdueGroup[];
  missed: OverdueMissedGroup[];
  missedCount: number;
  // The chip in effect after the fallback to "all".
  person: string;
  // taskId -> the open dates (overdue + missed) inside the mark window, only when there is more than one.
  skipAll: Record<string, string[]>;
  total: number;
}

export interface OverdueMissedGroup {
  items: RoutineOverdueItem[];
  key: string;
  // More than one missed date of the same task: "Wash the dishes · 2 missed" and "Skip all".
  many: boolean;
}

// Spec 179 FR 8-13, 24: the overdue read as the screen shows it. The states are re-derived from the client clock, so an
// item whose missed day arrived moves to "Missed" at midnight without a reload, and a missed one that left the mark
// window drops out. Pure.
export function groupRoutineOverdue(input: GroupOverdueInput): OverdueGrouped {
  const { clock, meId, overdue } = input;
  const windowStart = addDays(clock.today, -ROUTINE_MARK_WINDOW_DAYS);
  const routineFilter = new Set(input.filterRoutineIds);
  const everything = [...overdue.overdue, ...overdue.missed]
    .filter(
      (item) => routineFilter.size === 0 || routineFilter.has(item.routineId),
    )
    .map((item) => ({
      item,
      state: routineEffectiveState(item, clock),
    }));
  const open = everything
    .filter((entry) => entry.state === "OVERDUE")
    .map((entry) => entry.item);
  const missedAll = everything
    .filter(
      (entry) => entry.state === "MISSED" && entry.item.dueDate >= windowStart,
    )
    .map((entry) => entry.item);

  function groupOf(item: RoutineOverdueItem): string {
    if (overdue.routines[item.routineId]?.owner.type === OwnerType.USER) {
      return meId;
    }

    return item.ownerUserId ?? OVERDUE_UNASSIGNED;
  }

  const members = overdue.people.filter((person) => person.userId !== meId);
  const chips = buildChips(open, members, groupOf, meId);
  const person = chips.some((chip) => chip.key === input.person)
    ? input.person
    : OVERDUE_ALL;

  function matches(item: RoutineOverdueItem): boolean {
    if (person === OVERDUE_ALL) {
      return true;
    }

    return groupOf(item) === (person === OVERDUE_MINE ? meId : person);
  }

  const order = [
    meId,
    ...members.map((entry) => entry.userId),
    OVERDUE_UNASSIGNED,
  ];
  const groups = order
    .map((key) => ({
      items: open
        .filter((item) => groupOf(item) === key && matches(item))
        .sort(byDueThenName(overdue)),
      key,
    }))
    .filter((group) => group.items.length > 0);
  // A person that left the readable list still shows (their items are not lost): after the members.
  const known = new Set(order);
  const extra = [...new Set(open.map(groupOf))].filter(
    (key) => !known.has(key),
  );

  extra.forEach((key) =>
    groups.splice(
      groups.length - (groups.at(-1)?.key === OVERDUE_UNASSIGNED ? 1 : 0),
      0,
      {
        items: open
          .filter((item) => groupOf(item) === key && matches(item))
          .sort(byDueThenName(overdue)),
        key,
      },
    ),
  );

  const missed = missedAll.filter(matches);
  const missedGroups = groupMissed(missed, overdue);

  return {
    chips,
    groups,
    missed: missedGroups,
    missedCount: missed.length,
    person,
    skipAll: skipAllOf([...open, ...missedAll], windowStart),
    total: open.length,
  };
}

function buildChips(
  open: RoutineOverdueItem[],
  members: RoutineOverdue["people"],
  groupOf: (item: RoutineOverdueItem) => string,
  meId: string,
): OverdueChip[] {
  function count(key: string): number {
    return open.filter((item) => groupOf(item) === key).length;
  }
  const chips: OverdueChip[] = [
    { count: open.length, key: OVERDUE_ALL, kind: "all" },
    { count: count(meId), key: OVERDUE_MINE, kind: "mine" },
  ];

  members.forEach((member) => {
    const total = count(member.userId);

    if (total > 0) {
      chips.push({ count: total, key: member.userId, kind: "person" });
    }
  });

  const unassigned = count(OVERDUE_UNASSIGNED);

  if (unassigned > 0) {
    chips.push({
      count: unassigned,
      key: OVERDUE_UNASSIGNED,
      kind: "unassigned",
    });
  }

  return chips;
}

function byDueThenName(overdue: RoutineOverdue) {
  return (a: RoutineOverdueItem, b: RoutineOverdueItem) =>
    a.dueDate.localeCompare(b.dueDate) ||
    (overdue.routines[a.routineId]?.name ?? "").localeCompare(
      overdue.routines[b.routineId]?.name ?? "",
    ) ||
    a.task.name.localeCompare(b.task.name);
}

function groupMissed(
  items: RoutineOverdueItem[],
  overdue: RoutineOverdue,
): OverdueMissedGroup[] {
  function newest(a: RoutineOverdueItem, b: RoutineOverdueItem): number {
    return (
      b.dueDate.localeCompare(a.dueDate) ||
      (overdue.routines[a.routineId]?.name ?? "").localeCompare(
        overdue.routines[b.routineId]?.name ?? "",
      ) ||
      a.task.name.localeCompare(b.task.name)
    );
  }
  const sorted = [...items].sort(newest);
  const byTask = new Map<string, RoutineOverdueItem[]>();

  sorted.forEach((item) => {
    byTask.set(item.taskId, [...(byTask.get(item.taskId) ?? []), item]);
  });

  return [...byTask.entries()].map(([taskId, list]) => ({
    items: list,
    key: taskId,
    many: list.length > 1,
  }));
}

function skipAllOf(
  items: RoutineOverdueItem[],
  windowStart: string,
): Record<string, string[]> {
  const dates = new Map<string, string[]>();

  items
    .filter((item) => item.dueDate >= windowStart)
    .forEach((item) => {
      dates.set(item.taskId, [...(dates.get(item.taskId) ?? []), item.dueDate]);
    });

  return Object.fromEntries(
    [...dates.entries()]
      .filter(([, list]) => list.length > 1)
      .map(([taskId, list]) => [taskId, [...list].sort()]),
  );
}
