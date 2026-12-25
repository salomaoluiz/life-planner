import {
  RoutineDay,
  RoutineOverdue,
  RoutineOverdueItem,
  RoutineTurnAlert,
} from "@domain/entities/routine/RoutineEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import {
  OVERDUE_UNASSIGNED,
  OverdueGroup,
  OverdueMissedGroup,
} from "@domain/services/routine/groupRoutineOverdue";
import { routineMissedDeadline } from "@domain/services/routine/routineMissedRule";
import { RoutineClock } from "@domain/services/routine/routineOccurrence";
import {
  formatShortDay,
  OccurrenceUI,
  toOccurrenceUIModel,
} from "@screens/Routine/models/OccurrenceUIModel";
import { Translate } from "@screens/Routine/models/routineSummary";

export interface OverdueAlertUI {
  dates: string;
  key: string;
  line: string;
  name: string;
  taskId: string;
  taskName: string;
  userId: string;
}

export interface OverdueContext {
  clock: RoutineClock;
  languageTag: string;
  meId: string;
  members: Map<string, { name: string; photoUrl?: string }>;
  now?: Date;
  overdue: RoutineOverdue;
  t: Translate;
}

export interface OverdueGroupUI {
  count: string;
  key: string;
  name: string;
  neutral: boolean;
}

export interface OverdueMissedItemUI {
  dueDate: string;
  readOnly: boolean;
  taskId: string;
  ui: OccurrenceUI;
}

export interface OverdueMissedUI {
  // The `many` group has no single date to act on.
  items: OverdueMissedItemUI[];
  key: string;
  many: boolean;
  meta: string;
  name: string;
  tag: string;
  taskId: string;
}

export interface OverdueRowUI {
  // The warning tag of a task that has a turn alert ("N times in a row").
  alertLabel: null | string;
  deadline: string;
  deadlineShort: string;
  dueDate: string;
  key: string;
  meta: string;
  name: string;
  readOnly: boolean;
  routineColor: string;
  routineIcon: string;
  // "Overdue · 4 days ago" (web) and "4 days ago" (phone).
  tag: string;
  tagShort: string;
  taskId: string;
  ui: OccurrenceUI;
}

const MS_PER_DAY = 86_400_000;

// "yesterday", "4 days ago" or "today" (a late occurrence of today).
export function ageOf(dueDate: string, today: string, t: Translate): string {
  const days = daysBetween(dueDate, today);

  if (days <= 0) {
    return t("routines.overdue.age.today");
  }

  return days === 1
    ? t("routines.overdue.age.yesterday")
    : t("routines.overdue.age.days", { count: days });
}

// The overdue read as a day read: what `toOccurrenceUIModel` and the shared menu rules expect.
export function overdueToDay(overdue: RoutineOverdue): RoutineDay {
  return {
    date: overdue.today,
    items: [...overdue.overdue, ...overdue.missed],
    previous: [],
    previousTotal: 0,
    rooms: overdue.rooms,
    routines: overdue.routines,
    summary: {
      done: 0,
      due: 0,
      incomingRequests: 0,
      maintenanceOverdue: 0,
      myOverdue: 0,
      skipped: 0,
    },
    timeZone: overdue.timeZone,
    today: overdue.today,
    upcoming: [],
    weekGoals: [],
  };
}

export function personName(id: null | string, ctx: OverdueContext): string {
  if (id === null) {
    return ctx.t("routines.overdue.group.unassigned");
  }

  if (id === ctx.meId) {
    return ctx.t("routines.today.you");
  }

  return ctx.members.get(id)?.name ?? ctx.t("routines.formerMember");
}

export function toAlertUI(
  alert: RoutineTurnAlert,
  ctx: OverdueContext,
): OverdueAlertUI {
  const { t } = ctx;
  const name = personName(alert.userId, ctx);
  const dates = [...alert.dueDates]
    .sort()
    .map((date) => formatShortDay(date, t))
    .join(", ");

  return {
    dates: t("routines.alert.dates", { dates }),
    key: `${alert.taskId}|${alert.userId}`,
    line: t("routines.alert.line", { count: alert.count, name }),
    name,
    taskId: alert.taskId,
    taskName: alert.taskName,
    userId: alert.userId,
  };
}

export function toGroupUI(
  group: OverdueGroup,
  ctx: OverdueContext,
): OverdueGroupUI {
  const { t } = ctx;
  const count = group.items.length;
  const unassigned = group.key === OVERDUE_UNASSIGNED;

  return {
    count:
      count === 1
        ? t("routines.overdue.group.countOne")
        : t("routines.overdue.group.count", { count }),
    key: group.key,
    name: unassigned
      ? t("routines.overdue.group.unassigned")
      : personName(group.key, ctx),
    neutral: unassigned,
  };
}

export function toMissedUI(
  group: OverdueMissedGroup,
  ctx: OverdueContext,
): OverdueMissedUI {
  const { t } = ctx;
  const first = group.items[0];
  const ref = ctx.overdue.routines[first.routineId];
  const dates = [...group.items]
    .map((item) => item.dueDate)
    .sort()
    .map((date) => formatShortDay(date, t))
    .join(", ");

  return {
    items: group.items.map((item) => {
      const ui = uiOf(item, ctx);

      return {
        dueDate: item.dueDate,
        readOnly: ui.readOnly,
        taskId: item.taskId,
        ui,
      };
    }),
    key: group.key,
    many: group.many,
    meta: [ref?.name, dates, ownerText(first, ctx)].filter(Boolean).join(" · "),
    name: first.task.name,
    tag: group.many
      ? t("routines.overdue.missed.tagMany", { count: group.items.length })
      : t("routines.overdue.missed.tag"),
    taskId: first.taskId,
  };
}

export function toOverdueRowUI(
  item: RoutineOverdueItem,
  alerts: RoutineTurnAlert[],
  ctx: OverdueContext,
): OverdueRowUI {
  const { clock, overdue, t } = ctx;
  const ref = overdue.routines[item.routineId];
  const ui = uiOf(item, ctx);
  const age = ageOf(item.dueDate, clock.today, t);
  const deadline = routineMissedDeadline({
    frequencyKind: item.task.frequencyKind,
    missedBy: item.missedBy,
    missedOn: item.missedOn,
  });
  const date = deadline.date ? formatShortDay(deadline.date, t) : "";
  const full = {
    DAYS: t("routines.overdue.deadline.days", { date }),
    NEXT: t("routines.overdue.deadline.next", { date }),
    ONCE: t("routines.overdue.deadline.once"),
  }[deadline.kind];
  const short = {
    DAYS: t("routines.overdue.deadlineShort.days", { date }),
    NEXT: t("routines.overdue.deadlineShort.next", { date }),
    ONCE: t("routines.overdue.deadlineShort.once"),
  }[deadline.kind];
  const alert = alerts.find((candidate) => candidate.taskId === item.taskId);

  return {
    alertLabel: alert
      ? t("routines.alert.line", {
          count: alert.count,
          name: personName(alert.userId, ctx),
        })
      : null,
    deadline: full,
    deadlineShort: short,
    dueDate: item.dueDate,
    key: `${item.taskId}|${item.dueDate}`,
    meta: [
      ref?.name,
      item.task.frequencyKind === "ONCE"
        ? t("routines.overdue.meta.once")
        : undefined,
      ownerPart(item, ctx),
      t("routines.overdue.meta.due", {
        date: formatShortDay(item.dueDate, t),
      }),
    ]
      .filter(Boolean)
      .join(" · "),
    name: item.task.name,
    readOnly: ui.readOnly,
    routineColor: ref?.color ?? "",
    routineIcon: ref?.icon ?? "",
    tag: t("routines.overdue.tag", { age }),
    tagShort: age,
    taskId: item.taskId,
    ui,
  };
}

function daysBetween(from: string, to: string): number {
  const [fy, fm, fd] = from.split("-").map(Number);
  const [ty, tm, td] = to.split("-").map(Number);

  return Math.round(
    (Date.UTC(ty, tm - 1, td) - Date.UTC(fy, fm - 1, fd)) / MS_PER_DAY,
  );
}

// "Your turn" / "<name>'s turn" for a rotation, the name of a single assignee, "Any member" for the rest; nothing on a
// personal routine.
function ownerPart(
  item: RoutineOverdueItem,
  ctx: OverdueContext,
): string | undefined {
  const { overdue, t } = ctx;

  if (overdue.routines[item.routineId]?.owner.type === OwnerType.USER) {
    return undefined;
  }

  if (item.task.assignmentMode === "ROTATION") {
    const turn = item.turnUserId ?? item.ownerUserId;

    if (turn === null) {
      return undefined;
    }

    return turn === ctx.meId
      ? t("routines.swap.row.yourTurn")
      : t("routines.overdue.meta.turnOf", { name: personName(turn, ctx) });
  }

  return item.task.assigneeIds.length === 1
    ? personName(item.task.assigneeIds[0], ctx)
    : t("routines.today.anyMember");
}

function ownerText(item: RoutineOverdueItem, ctx: OverdueContext): string {
  return ownerPart(item, ctx) ?? personName(item.ownerUserId ?? ctx.meId, ctx);
}

function uiOf(item: RoutineOverdueItem, ctx: OverdueContext): OccurrenceUI {
  return toOccurrenceUIModel({
    clock: ctx.clock,
    day: overdueToDay(ctx.overdue),
    languageTag: ctx.languageTag,
    meId: ctx.meId,
    members: ctx.members,
    now: ctx.now,
    occurrence: item,
    t: ctx.t,
    timeZone: ctx.overdue.timeZone,
  });
}
