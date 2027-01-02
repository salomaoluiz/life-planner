import { OccurrenceChipState } from "@components";
import {
  ROUTINE_MARK_WINDOW_DAYS,
  RoutineDay,
  RoutineWeek,
  RoutineWeekItem,
  RoutineWeekPerson,
} from "@domain/entities/routine/RoutineEntities";
import {
  RoutineStockLinkLite,
  RoutineStockMode,
} from "@domain/entities/routine/RoutineStockEntities";
import {
  WeekDayTotal,
  weekItemState,
  WeekRow,
} from "@domain/services/routine/groupRoutineWeek";
import { formatGoalAmount } from "@domain/services/routine/routineGoalAmount";
import { RoutineClock } from "@domain/services/routine/routineOccurrence";
import { addDays } from "@domain/services/routine/routineSchedule";
import {
  routineWeekActions,
  WeekAction,
} from "@domain/services/routine/routineWeekActions";
import { TranslationKeys } from "@presentation/i18n/types";
import {
  formatShortDay,
  OccurrenceUI,
  toOccurrenceUIModel,
} from "@screens/Routine/models/OccurrenceUIModel";
import { Translate } from "@screens/Routine/models/routineSummary";

export interface WeekActionUI {
  label: string;
  name: WeekAction;
  primary: boolean;
}

export interface WeekChipUI {
  accessibilityLabel: string;
  // Spec 185 FR 6: the color of the 6 px room dot before the name; none for a task with no room.
  dotColor?: string;
  item: RoutineWeekItem;
  key: string;
  label: string;
  // Spec 191 FR 18: a past goal day below the goal (amber look).
  partial?: boolean;
  state: OccurrenceChipState;
  // Spec 179: "Missed" under the name of a missed chip. Spec 191: "3/8" of a goal task ("8" on a future day).
  subLabel?: string;
}

// Spec 178 FR 19: a day of the phone list: the people with an item that day, each with their items.
export interface WeekCompactItemUI extends WeekChipUI {
  meta: string;
  tag: { label: string; tone: "accent" | "neutral" };
}

export interface WeekDaySectionUI {
  date: string;
  groups: {
    count: string;
    id: string;
    items: WeekCompactItemUI[];
    kind: WeekRow["kind"];
    name: string;
  }[];
  isToday: boolean;
  title: string;
  total: string;
}

export interface WeekDetailUI {
  actions: WeekActionUI[];
  badge: null | { label: string; tone: "accent" | "expense" | "warning" };
  key: string;
  meta: string;
  name: string;
  person: { name: string; neutral: boolean };
  reason: null | string;
  stateLabel: string;
  stateTone: "expense" | "income" | "secondary";
  // Spec 186 FR 17: the stock items of the task and how they are taken out (the chips under the state line).
  stockItems: RoutineStockLinkLite[];
  stockMode: RoutineStockMode;
  taskId: string;
}

export interface WeekGoalRowUI {
  count: string;
  key: string;
  label: string;
  // Spec 179 FR 16a: set for an ended week with a shortfall ("Walk · 3 of 4 · 1 missing"): drawn as the dashed band chip.
  missedLabel: null | string;
  progress: number;
  taskId: string;
}

export interface WeekRowUI {
  // Spec 179 FR 19: "Did not do the last N times of <task>" under the name of the person.
  alerts: { key: string; label: string; userId: string }[];
  cells: Record<string, WeekChipUI[]>;
  end: string;
  goals: WeekGoalRowUI[];
  hint: string;
  id: string;
  kind: WeekRow["kind"];
  name: string;
  total: { done: number; total: number };
}

// Spec 178 section 8: the labels, the chips and the detail of the week, in the language of the user.
export interface WeekUIContext {
  clock: RoutineClock;
  languageTag: string;
  meId: string;
  now?: Date;
  t: Translate;
  week: RoutineWeek;
}

export const UNASSIGNED_ID = "unassigned";

const ACTION_LABELS: Record<WeekAction, TranslationKeys> = {
  cancel: "routines.swap.menu.cancel",
  change: "routines.swap.menu.change",
  comments: "routines.comments.menu",
  done: "routines.week.action.done",
  doNow: "routines.week.action.doNow",
  goalAdd: "routines.goal.log",
  goalOther: "routines.goal.otherValue",
  goalUndo: "routines.goal.undo",
  history: "routines.occurrenceMenu.history",
  markBy: "routines.menu.markBy",
  markNote: "routines.markDone.confirmNote",
  open: "routines.menu.openTask",
  pass: "routines.swap.menu.pass",
  skip: "routines.menu.skip",
  swap: "routines.swap.menu.swap",
  undo: "routines.menu.undo",
};

const STATE_KEYS: Record<string, TranslationKeys> = {
  DONE: "routines.week.state.done",
  MISSED: "routines.week.state.missed",
  OVERDUE: "routines.week.state.overdue",
  PENDING: "routines.week.state.pending",
  SKIPPED: "routines.week.state.skipped",
};

export function itemKey(item: { dueDate: string; taskId: string }): string {
  return `${item.taskId}|${item.dueDate}`;
}

export function membersOf(
  people: RoutineWeekPerson[],
): Map<string, { name: string }> {
  return new Map(
    people.map((person) => [person.userId, { name: person.name }]),
  );
}

export function personNameOf(
  rowUserId: null | string,
  ctx: WeekUIContext,
): string {
  if (rowUserId === null) {
    return ctx.t("routines.week.unassigned");
  }

  return (
    ctx.week.people.find((person) => person.userId === rowUserId)?.name ??
    ctx.t("routines.formerMember")
  );
}

// The banner and the reason line say "since <today - 7>".
export function sinceOf(today: string): string {
  return addDays(today, -ROUTINE_MARK_WINDOW_DAYS);
}

export function toChipUI(
  item: RoutineWeekItem,
  ctx: WeekUIContext,
): WeekChipUI {
  const { clock, t } = ctx;
  const state = weekItemState(item, clock);
  const missed = state === "MISSED";
  const stateLabel = t(STATE_KEYS[state]);
  const room = ctx.week.rooms.find((candidate) => candidate.id === item.roomId);
  const said = {
    date: formatShortDay(item.dueDate, t),
    name: item.task.name,
    person: personNameOf(item.rowUserId, ctx),
    state: stateLabel,
  };

  return {
    accessibilityLabel: room
      ? t("routines.week.a11y.itemRoom", { ...said, room: room.name })
      : t("routines.week.a11y.item", said),
    dotColor: room?.color,
    item,
    key: itemKey(item),
    label: item.task.name,
    ...(item.goal ? goalChip(item, ctx) : {}),
    state: state.toLowerCase() as OccurrenceChipState,
    ...(item.goal ? {} : { subLabel: missed ? stateLabel : undefined }),
  };
}

// The phone list: Monday to Sunday, every item listed, the people with nothing that day left out.
export function toDaySections(
  days: WeekDayTotal[],
  rows: WeekRowUI[],
  ctx: WeekUIContext,
): WeekDaySectionUI[] {
  const { t } = ctx;

  return days.map((day) => ({
    date: day.date,
    groups: rows
      .filter((row) => (row.cells[day.date] ?? []).length > 0)
      .map((row) => {
        const chips = row.cells[day.date];

        return {
          count: `${chips.filter((chip) => chip.state === "done").length}/${chips.length}`,
          id: row.id,
          items: chips.map((chip) => toCompactItem(chip, ctx)),
          kind: row.kind,
          name: row.name,
        };
      }),
    isToday: day.isToday,
    title: day.isToday
      ? t("routines.week.dayToday", { day: formatShortDay(day.date, t) })
      : formatShortDay(day.date, t),
    total: t("routines.week.doneCount", { done: day.done, total: day.total }),
  }));
}

// The detail bar (web) and the sheet (phone): the same model, the same actions.
export function toDetailUI(
  item: RoutineWeekItem,
  ctx: WeekUIContext,
): WeekDetailUI {
  const { clock, t } = ctx;
  const day = weekToDay(ctx.week);
  const ui: OccurrenceUI = toOccurrenceUIModel({
    clock,
    day,
    languageTag: ctx.languageTag,
    meId: ctx.meId,
    members: membersOf(ctx.week.people),
    now: ctx.now,
    occurrence: item,
    t,
    timeZone: ctx.week.timeZone,
  });
  const result = routineWeekActions({
    isFamily: ui.isFamily,
    item,
    meId: ctx.meId,
    readOnly: ui.readOnly,
    today: clock.today,
  });
  const state = weekItemState(item, clock);
  const showDate = item.mark !== null || item.dueDate >= clock.today;
  const stateLine = stateLineOf(state, item, ctx);

  return {
    actions: result.actions
      .flatMap((name): WeekAction[] => {
        if (name === "done" || name === "doNow") {
          return [name, "markNote"];
        }

        // Spec 190 FR 16: "Comments" goes before "View task history".
        return name === "history" ? ["comments", name] : [name];
      })
      .map((name) => ({
        label:
          name === "goalAdd" && item.goal
            ? `+${formatGoalAmount(item.goal.step, ctx.languageTag)}`
            : t(ACTION_LABELS[name]),
        name,
        primary: name === "done" || name === "doNow" || name === "goalAdd",
      })),
    badge: ui.swap ? { label: ui.swap.label, tone: ui.swap.tone } : null,
    key: itemKey(item),
    meta: showDate
      ? `${formatShortDay(item.dueDate, t)} · ${ui.meta}`
      : ui.meta,
    name: item.task.name,
    person: {
      name: personNameOf(item.rowUserId, ctx),
      neutral: item.rowUserId === null,
    },
    reason:
      result.reason === "OUT_OF_WINDOW"
        ? t("routines.week.outOfWindow.mark", {
            date: formatShortDay(sinceOf(clock.today), t),
          })
        : null,
    stateLabel: stateLine.label,
    stateTone: stateLine.tone,
    stockItems: item.stockItems,
    stockMode: item.stockMode,
    taskId: item.taskId,
  };
}

export function toRowUI(row: WeekRow, ctx: WeekUIContext): WeekRowUI {
  const { t } = ctx;
  const person = ctx.week.people.find(
    (candidate) => candidate.userId === row.userId,
  );
  const hints: Record<WeekRow["kind"], string> = {
    FORMER_MEMBER: t("routines.week.leftFamily"),
    MEMBER: "",
    UNASSIGNED: t("routines.week.unassignedHint"),
    VIEWER: t("routines.week.hintViewer"),
  };

  return {
    alerts: ctx.week.alerts
      .filter((alert) => row.userId !== null && alert.userId === row.userId)
      .map((alert) => ({
        key: `${alert.taskId}|${alert.userId}`,
        label: t("routines.week.alert.under", {
          count: alert.count,
          task: alert.taskName,
        }),
        userId: alert.userId,
      })),
    cells: Object.fromEntries(
      Object.entries(row.cells).map(([date, items]) => [
        date,
        items.map((item) => toChipUI(item, ctx)),
      ]),
    ),
    end: `${row.done}/${row.total}`,
    goals: row.goals.map((goal) => ({
      count: `${goal.done}/${goal.target}`,
      key: goal.taskId,
      label: goal.name,
      missedLabel:
        goal.missed !== null && goal.missed > 0
          ? `${goal.name} · ${t("routines.week.goalMissed", {
              done: goal.done,
              missing: goal.missed,
              target: goal.target,
            })}`
          : null,
      progress:
        goal.target > 0 ? Math.min(goal.done, goal.target) / goal.target : 0,
      taskId: goal.taskId,
    })),
    hint: hints[row.kind],
    id: row.userId ?? UNASSIGNED_ID,
    kind: row.kind,
    name:
      row.kind === "UNASSIGNED"
        ? t("routines.week.unassigned")
        : (person?.name ?? t("routines.formerMember")),
    total: { done: row.done, total: row.total },
  };
}

// The week as a day read: what `toOccurrenceUIModel` and the shared menu rules expect.
export function weekToDay(week: RoutineWeek): RoutineDay {
  return {
    date: week.today,
    items: week.items,
    previous: [],
    previousTotal: 0,
    rooms: week.rooms,
    routines: week.routines,
    summary: {
      done: 0,
      due: 0,
      incomingRequests: 0,
      maintenanceOverdue: 0,
      myOverdue: 0,
      skipped: 0,
    },
    timeZone: week.timeZone,
    today: week.today,
    upcoming: [],
    weekGoals: [],
  };
}

// Spec 191 FR 18: "3/8" on today and past days, only the goal ("8") on a future day; a past day below the goal is amber.
function goalChip(
  item: RoutineWeekItem,
  ctx: WeekUIContext,
): Pick<WeekChipUI, "partial" | "subLabel"> {
  const goal = item.goal as NonNullable<RoutineWeekItem["goal"]>;
  function amount(value: number): string {
    return formatGoalAmount(value, ctx.languageTag);
  }
  const future = item.dueDate > ctx.clock.today;
  const reached = goal.total >= goal.goal;

  return {
    partial:
      item.dueDate < ctx.clock.today &&
      !reached &&
      goal.total > 0 &&
      item.mark?.status !== "SKIPPED",
    subLabel: future
      ? amount(goal.goal)
      : `${amount(goal.total)}/${amount(goal.goal)}`,
  };
}

function stateLineOf(
  state: string,
  item: RoutineWeekItem,
  ctx: WeekUIContext,
): { label: string; tone: WeekDetailUI["stateTone"] } {
  const { t } = ctx;

  if (state === "MISSED") {
    // Spec 179 FR 6: inside the mark window it can still be marked done or skipped; older ones are view only.
    return {
      label:
        item.dueDate >= sinceOf(ctx.clock.today)
          ? t("routines.week.state.missedDetail")
          : t("routines.week.state.missedOutOfWindow"),
      tone: "secondary",
    };
  }

  if (state === "OVERDUE") {
    return {
      label: t("routines.week.state.overdueSince", {
        date: formatShortDay(item.dueDate, t),
      }),
      tone: "expense",
    };
  }

  return {
    label: t(STATE_KEYS[state]),
    tone: state === "DONE" ? "income" : "secondary",
  };
}

function toCompactItem(
  chip: WeekChipUI,
  ctx: WeekUIContext,
): WeekCompactItemUI {
  const { t } = ctx;
  const ui = toOccurrenceUIModel({
    clock: ctx.clock,
    day: weekToDay(ctx.week),
    languageTag: ctx.languageTag,
    meId: ctx.meId,
    members: membersOf(ctx.week.people),
    now: ctx.now,
    occurrence: chip.item,
    t,
    timeZone: ctx.week.timeZone,
  });
  const mine =
    ui.turn?.badge === "mine" ||
    (ui.swap !== null && ui.swap.tone === "accent");

  return {
    ...chip,
    meta: ui.meta,
    tag: mine
      ? { label: t("routines.swap.row.yourTurn"), tone: "accent" }
      : {
          label: t(
            STATE_KEYS[
              chip.item.mark
                ? chip.item.mark.status
                : weekItemState(chip.item, ctx.clock)
            ],
          ),
          tone: "neutral",
        },
  };
}
