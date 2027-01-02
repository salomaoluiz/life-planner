import {
  NotificationItemEntity,
  RoutineNoticeEvent,
} from "@domain/entities/notification/NotificationEntity";
import {
  ROUTINE_GOAL_UNITS,
  RoutineGoalUnit,
} from "@domain/entities/routine/RoutineGoalEntities";
import { formatGoalAmount } from "@domain/services/routine/routineGoalAmount";
import { TranslationKeys } from "@presentation/i18n/types";
import { goalUnitText } from "@screens/Routine/models/goalUnitText";

import { NoticeRow } from "./NoticeUIModel";
import { routineItemLabel } from "./routineNoticeLabel";

export type RoutineCardKind = "LATE" | "REMINDER" | "SUMMARY" | "TURN";

export type RoutineCardTone = "accent" | "expense" | "income" | "warning";
export interface RoutineCardUI {
  action: string;
  actionRoute: string;
  badge: string;
  body: string;
  kind: RoutineCardKind;
  title: string;
  tone: RoutineCardTone;
}

interface Context {
  languageTag: string;
  row: NoticeRow;
  t: Translate;
  viewerId?: string;
}

type Translate = (
  key: TranslationKeys,
  params?: Record<string, unknown>,
) => string;

const TONES: Record<RoutineCardKind, RoutineCardTone> = {
  LATE: "expense",
  REMINDER: "income",
  SUMMARY: "accent",
  TURN: "warning",
};

const ACTIONS: Record<RoutineCardKind, TranslationKeys> = {
  LATE: "notifications.routineNotice.action.today",
  REMINDER: "notifications.routineNotice.action.today",
  SUMMARY: "notifications.routineNotice.action.summary",
  TURN: "notifications.routineNotice.action.overdue",
};

const EVENT_KIND: Record<RoutineNoticeEvent, RoutineCardKind> = {
  DAY_HABITS: "SUMMARY",
  DAY_OVERDUE: "SUMMARY",
  DAY_TODAY: "SUMMARY",
  LATE: "LATE",
  REMINDER: "REMINDER",
  TURN: "TURN",
};

// Spec 180 section 8 (artboard "Central de avisos com Rotinas"): the badge, title and body of a routine notice card, from
// the snapshot, in the language of the app.
export function toRoutineCard(context: Context): RoutineCardUI {
  const kind = kindOf(context.row);
  const content = contentOf(kind, context);
  const first = snapshotsOf(context.row)[0];

  return {
    ...content,
    action: context.t(ACTIONS[kind]),
    actionRoute: first?.route ?? "",
    kind,
    tone: TONES[kind],
  };
}

function contentOf(kind: RoutineCardKind, context: Context) {
  if (kind === "SUMMARY") {
    return summaryCard(context);
  }

  return kind === "TURN"
    ? turnCard(context)
    : reminderCard(context, kind === "LATE");
}

// "Wed 16, Fri 18 and Mon 21": the missed dates of a turn alert, newest first from the API, oldest first here.
function datesLabel(dates: string[], languageTag: string, t: Translate) {
  const formatter = new Intl.DateTimeFormat(languageTag, {
    day: "numeric",
    timeZone: "UTC",
    weekday: "short",
  });
  const labels = [...dates].sort().map((date) => {
    const parts = formatter.formatToParts(new Date(`${date}T00:00:00Z`));

    return `${partOf(parts, "weekday").replace(".", "")} ${partOf(parts, "day")}`;
  });

  return labels.length > 1
    ? `${labels.slice(0, -1).join(", ")} ${t("notifications.routineNotice.and")} ${labels[labels.length - 1]}`
    : labels.join("");
}

// Spec 191 FR 21: "Read: 12 of 20 pages" on the reminder of a goal task that is not done yet.
function goalProgress(
  snapshot: NotificationItemEntity["snapshot"],
  context: Context,
): string | undefined {
  const { goal } = snapshot;

  if (!goal) {
    return undefined;
  }

  const known = ROUTINE_GOAL_UNITS.includes(goal.unit as RoutineGoalUnit);

  // An unknown unit (a newer API) reads as its custom name, or the line is left out.
  if (!known && !goal.unitLabel) {
    return undefined;
  }

  return context.t("notifications.routineNotice.body.goalProgress", {
    goal: formatGoalAmount(goal.goal, context.languageTag),
    task: snapshot.taskName ?? snapshot.description,
    total: formatGoalAmount(goal.total, context.languageTag),
    unit: goalUnitText(
      context.t,
      {
        unit: known ? (goal.unit as RoutineGoalUnit) : "CUSTOM",
        unitLabel: goal.unitLabel,
      },
      goal.goal,
    ),
  });
}

function joinList(labels: string[], more: number, t: Translate): string {
  if (labels.length === 0) {
    return "";
  }

  const head = labels.join(", ");

  return more > 0
    ? `${head} ${t("notifications.routineNotice.andMore", { count: more })}`
    : head;
}

function joinParts(parts: (string | undefined)[]): string {
  return parts.filter(Boolean).join(" · ");
}

function kindOf(row: NoticeRow): RoutineCardKind {
  const items = snapshotsOf(row);

  if (items.some((item) => item.type === "ROUTINE_DAY")) {
    return "SUMMARY";
  }

  const event = items.find((item) => item.snapshot.routineEvent)?.snapshot
    .routineEvent;

  return event ? EVENT_KIND[event] : "REMINDER";
}

function partOf(parts: Intl.DateTimeFormatPart[], type: string): string {
  return parts.find((entry) => entry.type === type)?.value ?? "";
}

function reminderCard(context: Context, late: boolean) {
  const { t } = context;
  const snapshots = snapshotsOf(context.row).map((item) => item.snapshot);
  const first = snapshots[0];
  const many = snapshots.length > 1;
  const task = first.taskName ?? first.description;
  const title = reminderTitle({
    count: snapshots.length,
    late,
    many,
    t,
    task,
  });
  const body = many
    ? snapshots.map((snapshot) => snapshot.taskName ?? snapshot.description)
    : [
        joinParts([
          goalProgress(first, context),
          late
            ? t("notifications.routineNotice.body.late", {
                time: first.timeOfDay ?? "",
              })
            : undefined,
          first.routineName,
          whoseLabel(first, t),
        ]),
      ];

  return {
    badge: late
      ? t("notifications.routineNotice.badge.LATE")
      : t("notifications.routineNotice.badge.REMINDER", {
          time: first.timeOfDay ?? context.row.time,
        }),
    body: many ? body.join(" · ") : body[0],
    title,
  };
}

function reminderTitle(input: {
  count: number;
  late: boolean;
  many: boolean;
  t: Translate;
  task: string;
}): string {
  const { count, late, many, t, task } = input;

  if (many) {
    return t(
      late
        ? "notifications.routineNotice.title.lateMany"
        : "notifications.routineNotice.title.nowMany",
      { count },
    );
  }

  return late ? t("notifications.routineNotice.title.lateOne", { task }) : task;
}

function routineItemLabelOrDescription(
  item: NoticeRow["groups"][number]["items"][number],
  t: Translate,
): string {
  return item.type.startsWith("ROUTINE_")
    ? routineItemLabel(item, t)
    : item.label;
}

function snapshotsOf(row: NoticeRow) {
  return row.groups.flatMap((group) => group.items);
}

function summaryCard(context: Context) {
  const { row, t } = context;
  const items = snapshotsOf(row);
  const routineLines = items
    .filter((item) => item.type === "ROUTINE_DAY")
    .map((item) => summaryLine(item, t));
  const others = items
    .filter((item) => item.type !== "ROUTINE_DAY")
    .map((item) => routineItemLabelOrDescription(item, t));

  return {
    badge: t("notifications.routineNotice.badge.SUMMARY"),
    body: [...routineLines, ...others].join("\n"),
    title: row.title,
  };
}

// One summary line of Routines: "Routines today: 5 yours (3 with a time) · A 08:00, B 19:00 and 2 more".
function summaryLine(
  item: NoticeRow["groups"][number]["items"][number],
  t: Translate,
): string {
  const { snapshot } = item;
  const labels = (snapshot.labels ?? []).map((label, index) =>
    snapshot.labelsLate?.includes(index)
      ? `${label}: ${t("notifications.routineNotice.body.lastChance")}`
      : label,
  );
  const names = joinList(labels, snapshot.more ?? 0, t);

  // Spec 191 FR 21: the second line of the day, "Habits: Water 8 glasses, Read 20 pages +1" (the API wrote each label).
  if (snapshot.routineEvent === "DAY_HABITS") {
    return t("notifications.routineNotice.body.habitsLine", { list: names });
  }

  if (snapshot.routineEvent === "DAY_OVERDUE") {
    return joinParts([
      t("notifications.routineNotice.body.summaryOverdue", {
        count: snapshot.count ?? labels.length,
      }),
      names,
    ]);
  }

  return joinParts([
    t("notifications.routineNotice.body.summaryToday", {
      count: snapshot.count ?? labels.length,
      timed: snapshot.timed ?? 0,
    }),
    names,
  ]);
}

function turnCard(context: Context) {
  const { languageTag, t, viewerId } = context;
  const snapshot = snapshotsOf(context.row)[0].snapshot;
  const self = !!viewerId && snapshot.memberId === viewerId;
  const task = snapshot.taskName ?? snapshot.description;
  const count = snapshot.missedDates?.length ?? snapshot.count ?? 3;
  const mode = snapshot.mode
    ? t(`notifications.routineNotice.mode.${snapshot.mode}` as TranslationKeys)
    : "";

  return {
    badge: t("notifications.routineNotice.badge.TURN"),
    body: self
      ? `${joinParts([snapshot.routineName, mode])}. ${t("notifications.routineNotice.body.turnHint")}`
      : joinParts([
          snapshot.routineName,
          mode,
          snapshot.missedDates?.length
            ? t("notifications.routineNotice.body.turnMissed", {
                dates: datesLabel(snapshot.missedDates, languageTag, t),
              })
            : undefined,
        ]),
    title: self
      ? t("notifications.routineNotice.title.turnSelf", { count, task })
      : t("notifications.routineNotice.title.turnOther", {
          count,
          name: snapshot.memberName ?? "",
          task,
        }),
  };
}

function whoseLabel(
  snapshot: NotificationItemEntity["snapshot"],
  t: Translate,
): string {
  if (!snapshot.whose || snapshot.whose === "PERSONAL") {
    return "";
  }

  return t(
    `notifications.routineNotice.whose.${snapshot.whose}` as TranslationKeys,
    { name: snapshot.partnerName ?? "" },
  );
}
