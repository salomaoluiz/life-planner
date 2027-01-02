import { DayCellLook } from "@components";
import { OccurrenceComments } from "@domain/entities/routine/RoutineCommentEntities";
import {
  RoutineHistoryDay,
  RoutineHistoryDoer,
  RoutineHistoryPeriod,
  RoutineSkipReason,
  RoutineTaskHistory,
} from "@domain/entities/routine/RoutineEntities";
import { RoutineGoalUnit } from "@domain/entities/routine/RoutineGoalEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import { formatGoalAmount } from "@domain/services/routine/routineGoalAmount";
import { addDays } from "@domain/services/routine/routineSchedule";
import pluralKey from "@presentation/i18n/pluralKey";
import { TranslationKeys } from "@presentation/i18n/types";
import { goalProgressText } from "@screens/Routine/models/goalUnitText";
import {
  formatMonthDay,
  formatWeekdayDay,
  routineSummaryLine,
  Translate,
} from "@screens/Routine/models/routineSummary";

import {
  HistoryTitleKey,
  lookOf,
  shortKeyOf,
  titleKeyOf,
} from "./historyLooks";

export interface HistoryCellUI {
  accessibilityLabel: string;
  // Spec 190 FR 13: the comments of the day (the bubble of the cell).
  comments?: OccurrenceComments;
  day: number;
  look: DayCellLook;
  selectable: boolean;
  short: string;
}

export interface HistoryContext {
  // The ids of the family members who are still in it; absent = unknown (loading, or a personal routine).
  joinedIds?: Set<string>;
  languageTag: string;
  meId: string;
  t: Translate;
}

export interface HistoryDayDetailUI {
  canEditNote: boolean;
  canMarkDone: boolean;
  canSkip: boolean;
  canUndo: boolean;
  // "Mon Dec 21 2026": the date line of the web card.
  dateLabel: string;
  // The first letter and the name of who did it (the info card of the phone sheet); null when nobody did.
  doer: null | { initial: string; name: string };
  // Spec 185 FR 19, 22: the note of the mark and "Done 3 days late" / "On time" (a task that counts from the last time).
  extras: { key: "late" | "note"; text: string }[];
  // Spec 191: the quantity of the day ("5 de 8 copos") and whether the entries can still be edited from here (7 days back).
  goal: null | { canLog: boolean; step: number };
  // "in place of <name>", shown under the main line on the phone sheet and appended to it on the web card.
  inPlaceOf: null | string;
  kicker: string;
  // Lines under the title: the main one, then the quiet ones.
  lines: string[];
  readOnlyNote: null | string;
  title: string;
  titleTone: HistoryTone;
  windowNote: null | string;
}

export interface HistoryDoerUI {
  count: number;
  initial: string;
  key: string;
  name: string;
  ratio: number;
  tone: "accent" | "income" | "warning";
}

export interface HistoryPeriodUI {
  key: RoutineHistoryPeriod;
  label: string;
}

export interface HistoryTileUI {
  caption: string;
  value: string;
}

export type HistoryTone = "expense" | "income" | "neutral" | "warning";

const PERIOD_KEYS: Record<RoutineHistoryPeriod, TranslationKeys> = {
  "12M": "routines.history.period.12M",
  "30D": "routines.history.period.30D",
  "90D": "routines.history.period.90D",
};
const TITLE_KEYS: Record<HistoryTitleKey, TranslationKeys> = {
  AHEAD: "routines.history.day.title.AHEAD",
  DONE: "routines.history.day.title.DONE",
  MISSED: "routines.history.day.title.MISSED",
  OFF: "routines.history.day.title.OFF",
  OVERDUE: "routines.history.day.title.OVERDUE",
  PLANNED: "routines.history.day.title.PLANNED",
  SKIPPED: "routines.history.day.title.SKIPPED",
};
const TITLE_TONES: Record<HistoryTitleKey, HistoryTone> = {
  AHEAD: "income",
  DONE: "income",
  MISSED: "expense",
  OFF: "neutral",
  OVERDUE: "warning",
  PLANNED: "neutral",
  SKIPPED: "neutral",
};
const SKIP_REASON_KEYS: Record<RoutineSkipReason, TranslationKeys> = {
  NO_TIME: "routines.skip.noTime",
  NOT_NEEDED: "routines.skip.notNeeded",
  TRAVELING: "routines.skip.traveling",
};
const DOER_TONES = ["accent", "warning", "income"] as const;
const MS_PER_DAY = 86_400_000;

// Spec 182: everything the history screen shows, from one read and the people the viewer knows. Text goes through `t`;
// colours and sizes belong to the kit.
class RoutineTaskHistoryUIModel {
  readonly history: RoutineTaskHistory;
  readonly readOnly: boolean;
  get archivedTag(): null | string {
    const on = this.history.task.archivedOn;

    return on
      ? this.ctx.t("routines.history.archived", {
          date: formatMonthDay(on, this.ctx.languageTag),
        })
      : null;
  }
  get calendarTitle(): string {
    const [year, month] = this.history.month.split("-").map(Number);
    const text = new Intl.DateTimeFormat(this.ctx.languageTag, {
      month: "long",
      timeZone: "UTC",
      year: "numeric",
    }).format(new Date(Date.UTC(year, month - 1, 1)));

    return text.charAt(0).toUpperCase() + text.slice(1);
  }

  get counts(): { label: string; tone?: "expense"; value: string }[] {
    const period = this.history.stats?.period;
    const t = this.ctx.t;

    return [
      {
        label: t("routines.history.counts.done"),
        value: String(period?.done ?? 0),
      },
      {
        label: t("routines.history.counts.skipped"),
        value: String(period?.skipped ?? 0),
      },
      {
        label: t("routines.history.counts.missed"),
        tone: "expense",
        value: String(period?.missed ?? 0),
      },
    ];
  }

  get countsTitle(): string {
    return this.ctx.t("routines.history.counts.title");
  }

  get coveredLine(): null | string {
    const count = this.history.stats?.coveredCount ?? 0;

    return count > 0
      ? this.ctx.t(pluralKey("routines.history.doers.covered", count), {
          count,
        })
      : null;
  }

  get doers(): HistoryDoerUI[] {
    const doers = this.history.stats?.doers ?? [];
    const max = Math.max(1, ...doers.map((doer) => doer.count));

    return doers.map((doer, index) => {
      const name = this.doerName(doer);

      return {
        count: doer.count,
        initial: name.charAt(0).toUpperCase(),
        key: doer.userId ?? "former",
        name,
        ratio: doer.count / max,
        tone: DOER_TONES[index % DOER_TONES.length],
      };
    });
  }

  get emptyNote(): boolean {
    return (
      this.history.stats !== null && this.history.stats.closedInLookback === 0
    );
  }

  // Spec 191 FR 19: the 30 day chart of a goal task and the unit it reads in (the goal of the task, else the last stored day).
  get goalChart(): null | {
    series: NonNullable<RoutineTaskHistory["goalSeries"]>;
    unit: { unit: RoutineGoalUnit; unitLabel?: string };
  } {
    const series = this.history.goalSeries;
    const unit =
      this.history.task.goal ??
      [...this.history.days].reverse().find((day) => day.goal)?.goal;

    return series && unit
      ? { series, unit: { unit: unit.unit, unitLabel: unit.unitLabel } }
      : null;
  }

  get hasStats(): boolean {
    return this.history.stats !== null;
  }

  get isFamily(): boolean {
    return this.history.routine.owner.type === OwnerType.FAMILY;
  }

  get kicker(): string {
    return this.ctx.t("routines.history.kicker", {
      routine: this.history.routine.name,
    });
  }

  get legend(): { label: string; look: DayCellLook }[] {
    const t = this.ctx.t;

    return [
      { label: t("routines.history.legend.done"), look: "done" },
      { label: t("routines.history.legend.ahead"), look: "ahead" },
      { label: t("routines.history.legend.skipped"), look: "skipped" },
      { label: t("routines.history.legend.missed"), look: "missed" },
      { label: t("routines.history.legend.overdue"), look: "overdue" },
      { label: t("routines.history.legend.planned"), look: "planned" },
      { label: t("routines.history.legend.offSchedule"), look: "off" },
    ];
  }

  // The newest closed day of the month, the web card opens on it (the artboard preselects a day).
  get newestClosedDate(): null | string {
    const closed = this.history.days
      .filter(
        (day) =>
          day.kind === "DUE" &&
          ["DONE", "MISSED", "SKIPPED"].includes(day.state),
      )
      .map((day) => day.date)
      .sort();

    return closed[closed.length - 1] ?? null;
  }

  get nextDisabled(): boolean {
    return this.history.month >= this.history.range.lastMonth;
  }

  get nextMonth(): string {
    return this.shiftMonth(1);
  }

  // Spec 182 FR 13: a ONCE task has no numbers; its single occurrence reads as one status line.
  get onceStatus(): null | string {
    if (this.history.stats !== null) {
      return null;
    }

    const t = this.ctx.t;
    const tag = this.ctx.languageTag;
    const task = this.history.task;
    const entry = this.history.days.find((day) => day.kind === "DUE");

    if (entry?.state === "DONE" || entry?.state === "SKIPPED") {
      return t(
        entry.state === "DONE"
          ? "routines.history.once.done"
          : "routines.history.once.skipped",
        { date: formatMonthDay(entry.mark?.doneOn ?? entry.date, tag) },
      );
    }

    if (entry?.state === "OVERDUE" || entry?.state === "MISSED") {
      const count = Math.max(
        1,
        this.daysBetween(entry.date, this.history.today),
      );

      return t(pluralKey("routines.history.once.overdue", count), { count });
    }

    return t("routines.history.once.planned", {
      date: formatMonthDay(entry?.date ?? task.startDate, tag),
    });
  }

  get periodLabel(): string {
    const period = this.history.stats?.period;

    if (!period) {
      return "";
    }

    return period.cutByCountFrom
      ? this.ctx.t("routines.history.period.since", {
          date: formatMonthDay(this.history.countFrom, this.ctx.languageTag),
        })
      : this.ctx.t(PERIOD_KEYS[period.key]);
  }

  get periods(): HistoryPeriodUI[] {
    return (["30D", "90D", "12M"] as const).map((key) => ({
      key,
      label: this.ctx.t(PERIOD_KEYS[key]),
    }));
  }

  get prevDisabled(): boolean {
    return this.history.month <= this.history.range.firstMonth;
  }

  get prevMonth(): string {
    return this.shiftMonth(-1);
  }

  get rate(): HistoryTileUI & { title: string } {
    const period = this.history.stats?.period;
    const t = this.ctx.t;
    const closed = (period?.done ?? 0) + (period?.missed ?? 0);

    return {
      caption:
        period?.rate === null || period === undefined
          ? t("routines.history.rate.none")
          : t(
              period.unit === "WEEK"
                ? "routines.history.rate.lineWeeks"
                : "routines.history.rate.line",
              { closed, done: period.done },
            ),
      title: t("routines.history.rate.title", { period: this.periodLabel }),
      value:
        period?.rate === null || period === undefined ? "—" : `${period.rate}%`,
    };
  }

  get record(): HistoryTileUI & { title: string } {
    const stats = this.history.stats;
    const t = this.ctx.t;
    const record = stats?.record;
    const streak = stats?.streak;
    const same =
      !!record &&
      !!streak &&
      record.length > 0 &&
      record.length === streak.current &&
      record.from === streak.since;
    let caption = "";

    if (record && record.length > 0) {
      caption = same
        ? t("routines.history.record.current")
        : t("routines.history.record.range", {
            from: this.weekdayDay(record.from),
            to: this.weekdayDay(record.to),
          });
    }

    return {
      caption,
      title: t("routines.history.record.title"),
      value: record?.capped
        ? t("routines.history.streak.capped")
        : String(record?.length ?? 0),
    };
  }

  get ruleLines(): string[] {
    return [
      this.ctx.t("routines.history.rule.streak"),
      this.ctx.t("routines.history.rule.rate"),
    ];
  }

  get scheduleNotice(): null | { body: string; title: string } {
    const changed = this.history.task.scheduleChangedOn;

    if (changed === null || changed < this.history.task.startDate) {
      return null;
    }

    return {
      body: this.ctx.t("routines.history.scheduleNotice.body"),
      title: this.ctx.t("routines.history.scheduleNotice.title", {
        date: formatMonthDay(changed, this.ctx.languageTag),
      }),
    };
  }

  get streak(): HistoryTileUI & { title: string } {
    const streak = this.history.stats?.streak;
    const unitWeek = this.history.stats?.period.unit === "WEEK";
    const t = this.ctx.t;
    let caption = "";

    if (streak && (streak.current > 0 || streak.capped) && streak.since) {
      caption = t(
        unitWeek
          ? "routines.history.streak.weeks"
          : "routines.history.streak.since",
        { date: this.weekdayDay(streak.since) },
      );
    } else if (streak?.brokenOn) {
      caption = t("routines.history.streak.broken", {
        date: this.weekdayDay(streak.brokenOn),
      });
    }

    return {
      caption,
      title: t("routines.history.streak.title"),
      value: streak?.capped
        ? t("routines.history.streak.capped")
        : String(streak?.current ?? 0),
    };
  }

  get summaryLine(): string {
    const task = this.history.task;
    const t = this.ctx.t;
    const base = routineSummaryLine(task, this.ctx);

    if (!this.isFamily) {
      return base;
    }

    if (task.assignmentMode === "ROTATION" && task.rotation) {
      const unitKey = {
        MONTH: "routines.detail.rotation.summaryMonth",
        OCCURRENCE: "routines.detail.rotation.summaryOccurrence",
        WEEK: "routines.detail.rotation.summaryWeek",
      } as const;

      return `${base} · ${t(unitKey[task.rotation.unit])}: ${this.names(task.rotation.memberIds)}`;
    }

    return task.assigneeIds.length === 0
      ? `${base} · ${t("routines.detail.anyMember")}`
      : `${base} · ${t("routines.detail.assignedTo", { names: this.names(task.assigneeIds) })}`;
  }

  get title(): string {
    return this.history.task.name;
  }

  get weekdayLabels(): string[] {
    return ["1", "2", "3", "4", "5", "6", "7"].map((day) =>
      this.ctx.t(`routines.weekday.short.${day}` as TranslationKeys),
    );
  }

  private readonly byDate: Map<string, RoutineHistoryDay>;

  private readonly ctx: HistoryContext;

  constructor(history: RoutineTaskHistory, ctx: HistoryContext) {
    this.history = history;
    this.ctx = ctx;
    this.byDate = new Map(history.days.map((day) => [day.date, day]));
    this.readOnly =
      history.routine.readOnly ||
      history.task.archivedAt !== null ||
      history.task.archivedOn !== null;
  }

  cell(date: string): HistoryCellUI {
    const entry = this.byDate.get(date);
    const goalCell =
      entry?.goal && entry.kind === "DUE" ? this.goalCell(entry) : null;
    const look = goalCell?.look ?? lookOf(entry);
    const shortKey = goalCell ? null : shortKeyOf(look);
    const detail = entry ? this.dayDetail(date) : null;
    const comments = entry?.comments;
    // Spec 190 FR 13: the speech bubble of the cell is decorative, so the label says the comments.
    const said = comments
      ? `, ${this.ctx.t("routines.comments.badgeA11y", {
          count: comments.count,
          unread: comments.unread
            ? this.ctx.t("routines.comments.unreadA11y")
            : "",
        })}`
      : "";

    return {
      accessibilityLabel:
        (detail
          ? `${this.dateLabel(date)}, ${detail.doer ? [detail.lines[0], detail.inPlaceOf].filter(Boolean).join(" ") : detail.title}`
          : this.ctx.t("routines.history.day.notDue", {
              date: this.dateLabel(date),
            })) + said,
      comments,
      day: Number(date.slice(8, 10)),
      look,
      selectable: look !== "none",
      short: goalCell?.short ?? (shortKey ? this.ctx.t(shortKey) : ""),
    };
  }

  dateLabel(date: string, withYear = false): string {
    const label = formatWeekdayDay(date, this.ctx);

    return withYear ? `${label} ${date.slice(0, 4)}` : label;
  }

  dayDetail(date: string): HistoryDayDetailUI | null {
    const entry = this.byDate.get(date);

    if (!entry) {
      return null;
    }

    const t = this.ctx.t;
    const look = lookOf(entry);
    const titleKey = titleKeyOf(look);
    const mark = entry.mark;
    const owner = this.ownerName(entry.ownerUserId);
    const doerName = this.personName(mark?.doneById ?? null);
    const lines: string[] = [];
    let inPlaceOf: null | string = null;
    let doer: HistoryDayDetailUI["doer"] = null;

    if (mark?.status === "DONE" || (entry.kind === "OFF_SCHEDULE" && mark)) {
      doer = { initial: doerName.charAt(0).toUpperCase(), name: doerName };
      lines.push(t("routines.history.day.doneBy", { name: doerName }));

      if (mark.turnUserId && mark.turnUserId !== mark.doneById) {
        inPlaceOf = t("routines.history.day.inPlaceOf", {
          name: this.personName(mark.turnUserId),
        });
      }
    } else if (mark?.status === "SKIPPED") {
      const reason = this.skipReason(mark.skipReasonKey, mark.skipReason);
      const by = this.personName(mark.doneById ?? mark.markedById);

      lines.push(
        reason
          ? t("routines.history.day.skippedReason", { name: by, reason })
          : t("routines.history.day.skippedBy", { name: by }),
      );
    } else if (entry.state === "MISSED") {
      lines.push(t("routines.history.day.missed", { name: owner }));
    } else if (entry.state === "OVERDUE") {
      lines.push(t("routines.history.day.overdue", { name: owner }));
    } else if (entry.state === "PENDING") {
      lines.push(t("routines.history.day.planned", { name: owner }));
    }

    if (entry.kind === "OFF_SCHEDULE") {
      lines.unshift(
        entry.reason === "BEFORE_SCHEDULE_CHANGE" &&
          this.history.task.scheduleChangedOn
          ? t("routines.history.day.beforeChange", {
              date: formatMonthDay(
                this.history.task.scheduleChangedOn,
                this.ctx.languageTag,
              ),
            })
          : t("routines.history.day.offSchedule"),
      );
    }

    if (look === "ahead") {
      lines.push(
        t(pluralKey("routines.history.day.ahead", entry.daysEarly), {
          count: entry.daysEarly,
        }),
      );
    }

    if (mark) {
      lines.push(
        t("routines.history.day.markedAt", {
          date: this.markedDate(mark.markedAt),
          name: this.personName(mark.markedById),
          time: this.markedTime(mark.markedAt),
        }),
      );
    }

    if (look === "skipped") {
      lines.push(t("routines.history.day.skippedNote"));
    }

    if (look === "missed") {
      lines.push(
        [
          t("routines.history.day.missedNote"),
          entry.actions.length === 0 && !this.readOnly
            ? t("routines.history.day.windowClosed")
            : "",
        ]
          .filter(Boolean)
          .join(" "),
      );
    }

    const extras: HistoryDayDetailUI["extras"] = [];

    if (
      this.history.task.scheduleMode === "FROM_LAST_DONE" &&
      mark?.status === "DONE"
    ) {
      extras.push({
        key: "late",
        text: entry.daysLate
          ? t(pluralKey("routines.history.day.late", entry.daysLate), {
              count: entry.daysLate,
            })
          : t("routines.history.day.onTime"),
      });
    }

    if (mark?.status === "DONE" && mark.note) {
      extras.push({
        key: "note",
        text: t("routines.history.day.note", { note: mark.note }),
      });
    }

    const allowed = (action: RoutineHistoryDay["actions"][number]) =>
      !this.readOnly && entry.actions.includes(action);
    // Spec 191: a goal day is moved by its entries ("Mark done" and the undo of its own `DONE` answer GOAL_TASK_USE_ENTRIES).
    const goal = entry.goal && entry.kind === "DUE" ? entry.goal : null;
    const autoDone = goal !== null && mark?.status === "DONE";

    if (goal) {
      lines.unshift(
        goalProgressText(t, this.ctx.languageTag, {
          goal: goal.goal,
          total: goal.total,
          unit: goal.unit,
          unitLabel: goal.unitLabel,
        }),
      );
    }

    return {
      canEditNote: !this.readOnly && mark?.status === "DONE",
      canMarkDone: goal === null && allowed("MARK_DONE"),
      canSkip: allowed("SKIP"),
      canUndo: !autoDone && allowed("UNDO"),
      dateLabel: this.dateLabel(date, true),
      doer,
      extras,
      goal: goal
        ? {
            canLog:
              !this.readOnly &&
              date <= this.history.today &&
              date >= addDays(this.history.today, -7) &&
              mark?.status !== "SKIPPED",
            step: goal.step,
          }
        : null,
      inPlaceOf,
      kicker: t("routines.history.day.kicker", {
        date: this.dateLabel(date, true),
        task: this.history.task.name,
      }),
      lines,
      readOnlyNote: this.readOnly ? t("routines.history.readOnly") : null,
      title: t(TITLE_KEYS[titleKey]),
      titleTone: TITLE_TONES[titleKey],
      windowNote:
        entry.actions.length > 0 ? t("routines.history.day.window") : null,
    };
  }

  private daysBetween(from: string, to: string): number {
    return Math.round((Date.parse(to) - Date.parse(from)) / MS_PER_DAY);
  }

  private doerName(doer: RoutineHistoryDoer): string {
    if (doer.former || doer.userId === null) {
      return this.ctx.t("routines.history.doers.former");
    }

    return this.personName(doer.userId);
  }

  // Spec 191 FR 19: a goal day shows its total (green at the goal, amber below it on a past day, grey "P" skipped, grey "0"
  // on a closed due day without entries); today and the days ahead keep their own look with the quantity when there is one.
  private goalCell(entry: RoutineHistoryDay): {
    look: DayCellLook;
    short: string;
  } {
    const goal = entry.goal as NonNullable<RoutineHistoryDay["goal"]>;
    const total = formatGoalAmount(goal.total, this.ctx.languageTag);
    const reached = goal.total >= goal.goal || entry.state === "DONE";
    const past = entry.date < this.history.today;

    if (entry.state === "SKIPPED") {
      return {
        look: "skipped",
        short: this.ctx.t("routines.goal.skippedLetter"),
      };
    }

    if (reached) {
      return { look: "done", short: total };
    }

    if (!past) {
      return { look: "planned", short: goal.total > 0 ? total : "" };
    }

    return goal.total > 0
      ? { look: "overdue", short: total }
      : { look: "skipped", short: "0" };
  }

  private markedDate(markedAt: string): string {
    return this.dateLabel(
      new Intl.DateTimeFormat("en-CA", {
        timeZone: this.history.timeZone || "UTC",
      }).format(new Date(markedAt)),
    );
  }

  private markedTime(markedAt: string): string {
    return new Intl.DateTimeFormat(this.ctx.languageTag, {
      hour: "2-digit",
      hourCycle: "h23",
      minute: "2-digit",
      timeZone: this.history.timeZone || "UTC",
    }).format(new Date(markedAt));
  }

  private names(ids: string[]): string {
    return ids.map((id) => this.personName(id)).join(", ");
  }

  private ownerName(userId: null | string): string {
    return userId === null
      ? this.ctx.t("routines.history.day.noOwner")
      : this.personName(userId);
  }

  // "You" for the viewer, the name for a person the API knows, "Former member" for a deleted account, a person who left the
  // family (not in the joined members) or no id at all (decision 5).
  private personName(userId: null | string): string {
    const t = this.ctx.t;

    if (userId === null) {
      return t("routines.formerMember");
    }

    const person = this.history.people[userId];

    if (userId === this.ctx.meId || person?.kind === "VIEWER") {
      return t("routines.today.you");
    }

    const left =
      this.ctx.joinedIds !== undefined && !this.ctx.joinedIds.has(userId);

    return !person || left ? t("routines.formerMember") : person.name;
  }

  private shiftMonth(delta: number): string {
    const [year, month] = this.history.month.split("-").map(Number);
    const next = new Date(Date.UTC(year, month - 1 + delta, 1));

    return `${next.getUTCFullYear()}-${String(next.getUTCMonth() + 1).padStart(2, "0")}`;
  }

  private skipReason(
    key: null | RoutineSkipReason,
    text: null | string,
  ): string {
    return [key ? this.ctx.t(SKIP_REASON_KEYS[key]) : "", text ?? ""]
      .filter(Boolean)
      .join(" · ");
  }

  private weekdayDay(date: null | string): string {
    return date ? formatWeekdayDay(date, this.ctx) : "";
  }
}

export default RoutineTaskHistoryUIModel;
