import {
  RoutineDay,
  RoutineOccurrence,
} from "@domain/entities/routine/RoutineEntities";
import { RoutineRoomRef } from "@domain/entities/routine/RoutineRoomEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";

import {
  RoutineClock,
  routineEffectiveState,
  routineOccurrencePeriod,
} from "./routineOccurrence";

// Spec 174 FR 20-24: the pure grouping of the day read (period or person, only mine, owner filter, order, progress).
export interface DaySection {
  // `MORNING|AFTERNOON|EVENING|ANY` by period; `ME`, a user id or `ANY_MEMBER` by person.
  key: string;
  occurrences: RoutineOccurrence[];
}

export interface GroupedDay {
  done: RoutineOccurrence[];
  next: RoutineOccurrence[];
  previous: RoutineOccurrence[];
  progress: { done: number; skipped: number; total: number };
  // Spec 185 FR 5: the "By room" groups (empty unless `group` is ROOM); `sections` is empty then.
  roomGroups: RoomGroup[];
  sections: DaySection[];
  weekGoals: RoutineOccurrence[];
}

export interface GroupRoutineDayInput {
  // Spec 179: the client clock; an item that turned missed at midnight leaves "From previous days" without a reload.
  clock?: RoutineClock;
  day: RoutineDay;
  group: "PERIOD" | "PERSON" | "ROOM";
  meId: string;
  members: { id: string; name: string }[];
  onlyMine: boolean;
  ownerId?: string;
}

// Spec 185 FR 5: `key` is the room id or `NONE`; the done ones follow the open ones (the card shows "1 of 3").
export interface RoomGroup {
  done: number;
  items: RoutineOccurrence[];
  key: string;
  room: null | RoutineRoomRef;
  total: number;
}

export const ANY_MEMBER_KEY = "ANY_MEMBER";
export const NO_ROOM_KEY = "NONE";
export const ME_KEY = "ME";

const PERIODS = ["MORNING", "AFTERNOON", "EVENING", "ANY"] as const;
const PERIOD_RANK: Record<string, number> = {
  AFTERNOON: 1,
  EVENING: 2,
  MORNING: 0,
};

// FR 21 (and spec 178 FR 7, the week cells): EXACT by time, then PERIOD (morning to evening), then ANY; ties by routine name, task name, task id.
export function byOrder(day: Pick<RoutineDay, "routines">) {
  return (a: RoutineOccurrence, b: RoutineOccurrence) =>
    sortKey(a).localeCompare(sortKey(b)) ||
    nameKey(day.routines[a.routineId]?.name ?? "").localeCompare(
      nameKey(day.routines[b.routineId]?.name ?? ""),
    ) ||
    nameKey(a.task.name).localeCompare(nameKey(b.task.name)) ||
    a.taskId.localeCompare(b.taskId);
}

export function groupRoutineDay(input: GroupRoutineDayInput): GroupedDay {
  const { day } = input;

  function keep(occurrence: RoutineOccurrence): boolean {
    return isKept(occurrence, input);
  }
  // The API lists only unmarked occurrences in `previous` and `upcoming`; one marked on the screen (optimistic) leaves.
  function unmarked(occurrence: RoutineOccurrence): boolean {
    return keep(occurrence) && occurrence.mark === null;
  }
  const items = day.items.filter(keep);
  // Spec 179 FR 16: "From previous days" lists only OVERDUE (a MISSED one from a stale cache is left out).
  function overdueOnly(occurrence: RoutineOccurrence): boolean {
    return (
      occurrence.state !== "MISSED" &&
      (!input.clock ||
        routineEffectiveState(occurrence, input.clock) === "OVERDUE")
    );
  }
  const previous = day.previous
    .filter((occurrence) => unmarked(occurrence) && overdueOnly(occurrence))
    .sort(byDueDateThenOrder(day));
  const done = items.filter((item) => item.mark !== null).sort(byMarkedAtDesc);
  const open = items.filter((item) => item.mark === null).sort(byOrder(day));
  const skipped = done.filter((item) => item.mark?.status === "SKIPPED").length;
  const doneCount = done.length - skipped;
  const total = items.length - skipped;
  const base = {
    done,
    next: day.upcoming.filter(unmarked),
    progress: { done: doneCount, skipped, total },
    weekGoals: day.weekGoals.filter(
      (occurrence) => keep(occurrence) && occurrence.mark !== null,
    ),
  };

  if (input.group === "PERSON") {
    return {
      ...base,
      previous: [],
      roomGroups: [],
      sections: personSections([...previous, ...open], input),
    };
  }

  if (input.group === "ROOM") {
    return {
      ...base,
      previous: [],
      roomGroups: roomGroups([...previous, ...open], done, day.rooms),
      sections: [],
    };
  }

  return { ...base, previous, roomGroups: [], sections: periodSections(open) };
}

// Accent- and case-insensitive key of a name (FR 21).
export function nameKey(name: string): string {
  return name.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

// Spec 181: the "Only mine" predicate (spec 174 FR 22, 175 FR 19, 177 FR 1), shared with the Home card and mirrored in
// the API `OnlyMine`: a personal routine is mine; an occurrence with an owner (rotation turn, single assignee, override)
// is mine only when the owner is the user; a rotation with nobody on the turn is not; else no assignee (any member) or
// the user among several assignees.
export function routineIsMine(
  occurrence: Pick<RoutineOccurrence, "ownerUserId"> & {
    task: Pick<RoutineOccurrence["task"], "assigneeIds" | "assignmentMode">;
  },
  context: { meId: string; personal: boolean },
): boolean {
  if (context.personal) {
    return true;
  }

  if (occurrence.ownerUserId !== null) {
    return occurrence.ownerUserId === context.meId;
  }

  if (occurrence.task.assignmentMode === "ROTATION") {
    return false;
  }

  const ids = occurrence.task.assigneeIds;

  return ids.length === 0 || ids.includes(context.meId);
}

function assigneeKeys(
  occurrence: RoutineOccurrence,
  input: GroupRoutineDayInput,
): string[] {
  const ref = input.day.routines[occurrence.routineId];

  if (ref?.owner.type === OwnerType.USER) {
    return [ME_KEY];
  }

  // Spec 175 FR 19 and spec 177 FR 1: an occurrence with an owner (a rotation turn, a single assignee, an override)
  // belongs to its owner only; a rotation with nobody on the turn is "any member".
  const owner = occurrence.ownerUserId;

  if (owner !== null) {
    return [owner === input.meId ? ME_KEY : owner];
  }

  if (occurrence.task.assignmentMode === "ROTATION") {
    return [ANY_MEMBER_KEY];
  }

  const ids = occurrence.task.assigneeIds;

  if (ids.length === 0) {
    return [ANY_MEMBER_KEY];
  }

  return ids.map((id) => (id === input.meId ? ME_KEY : id));
}

function byDueDateThenOrder(day: RoutineDay) {
  const order = byOrder(day);

  return (a: RoutineOccurrence, b: RoutineOccurrence) =>
    a.dueDate.localeCompare(b.dueDate) || order(a, b);
}

function byMarkedAtDesc(a: RoutineOccurrence, b: RoutineOccurrence): number {
  // Only marked occurrences reach this sort, so the fallback text never decides an order.
  return String(b.mark?.markedAt).localeCompare(String(a.mark?.markedAt));
}

// FR 22: assigned to me, no assignee (any member) or a personal routine.
function isKept(
  occurrence: RoutineOccurrence,
  input: GroupRoutineDayInput,
): boolean {
  const ref = input.day.routines[occurrence.routineId];

  if (input.ownerId && ref?.owner.id !== input.ownerId) {
    return false;
  }

  if (!input.onlyMine) {
    return true;
  }

  return routineIsMine(occurrence, {
    meId: input.meId,
    personal: ref?.owner.type === OwnerType.USER,
  });
}

function periodSections(open: RoutineOccurrence[]): DaySection[] {
  return PERIODS.map((key) => ({
    key,
    occurrences: open.filter(
      (item) => routineOccurrencePeriod(item.task.time) === key,
    ),
  })).filter((section) => section.occurrences.length > 0);
}

// Me first, then the members in the given order, then people the app does not know, then "any member".
function personSections(
  open: RoutineOccurrence[],
  input: GroupRoutineDayInput,
): DaySection[] {
  const byKey = new Map<string, RoutineOccurrence[]>();

  open.forEach((occurrence) => {
    assigneeKeys(occurrence, input).forEach((key) => {
      byKey.set(key, [...(byKey.get(key) ?? []), occurrence]);
    });
  });

  const known = input.members
    .map((member) => member.id)
    .filter((id) => id !== input.meId);
  const unknown = [...byKey.keys()].filter(
    (key) => key !== ME_KEY && key !== ANY_MEMBER_KEY && !known.includes(key),
  );

  return [ME_KEY, ...known, ...unknown, ANY_MEMBER_KEY]
    .map((key) => ({ key, occurrences: byKey.get(key) ?? [] }))
    .filter((section) => section.occurrences.length > 0);
}

// Spec 185 FR 5: the rooms in the order of `rooms` (by position), then "No room" last; a room with nothing today never
// appears. Inside a group the 174 order holds (open ones by time, then the marked ones, latest first).
function roomGroups(
  open: RoutineOccurrence[],
  done: RoutineOccurrence[],
  rooms: RoutineRoomRef[],
): RoomGroup[] {
  const known = new Set(rooms.map((room) => room.id));

  function keyOf(occurrence: RoutineOccurrence): string {
    return occurrence.roomId !== null && known.has(occurrence.roomId)
      ? occurrence.roomId
      : NO_ROOM_KEY;
  }

  const sources: { key: string; room: null | RoutineRoomRef }[] = [
    ...[...rooms]
      .sort((a, b) => a.position - b.position || a.id.localeCompare(b.id))
      .map((room) => ({ key: room.id, room })),
    { key: NO_ROOM_KEY, room: null },
  ];

  return sources
    .map(({ key, room }) => {
      const items = [...open, ...done].filter(
        (occurrence) => keyOf(occurrence) === key,
      );
      const skipped = items.filter(
        (item) => item.mark?.status === "SKIPPED",
      ).length;

      return {
        done: items.filter((item) => item.mark?.status === "DONE").length,
        items,
        key,
        room,
        total: items.length - skipped,
      };
    })
    .filter((group) => group.items.length > 0);
}

function sortKey(occurrence: RoutineOccurrence): string {
  const time = occurrence.task.time;

  if (time.kind === "EXACT") {
    return `0-${time.time}`;
  }

  return time.kind === "PERIOD" ? `1-${PERIOD_RANK[time.period]}` : "2";
}
