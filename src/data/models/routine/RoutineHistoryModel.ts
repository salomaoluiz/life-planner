import {
  RoutineHistoryDay,
  RoutineHistoryMark,
  RoutineHistoryPeriod,
  RoutineHistoryStats,
  RoutineOccurrenceState,
  RoutineSkipReason,
  RoutineTaskHistory,
} from "@domain/entities/routine/RoutineEntities";

import RoutineCommentModel from "./RoutineCommentModel";
import RoutineGoalModel from "./RoutineGoalModel";
import RoutineOccurrenceModel from "./RoutineOccurrenceModel";
import RoutineTaskModel from "./RoutineTaskModel";

type Json = Record<string, unknown>;

const STATES: RoutineOccurrenceState[] = [
  "DONE",
  "MISSED",
  "OVERDUE",
  "PENDING",
  "SKIPPED",
];
const PERIODS: RoutineHistoryPeriod[] = ["12M", "30D", "90D"];
const ACTIONS = ["MARK_DONE", "SKIP", "UNDO"] as const;
const SKIP_REASONS: RoutineSkipReason[] = [
  "NO_TIME",
  "NOT_NEEDED",
  "TRAVELING",
];

// Spec 182 section 7: the history of one task. The API shape is the model; a day with an unknown state is dropped (the
// calendar draws it as "not due"), everything else is normalized.
class RoutineHistoryModel {
  static toDay(data: Json): null | RoutineHistoryDay {
    if (
      typeof data.date !== "string" ||
      !STATES.includes(data.state as RoutineOccurrenceState)
    ) {
      return null;
    }

    return {
      actions: Array.isArray(data.actions)
        ? data.actions.filter((action): action is (typeof ACTIONS)[number] =>
            ACTIONS.includes(action as (typeof ACTIONS)[number]),
          )
        : [],
      ...(RoutineCommentModel.toCounts(data.comments)
        ? { comments: RoutineCommentModel.toCounts(data.comments) }
        : {}),
      date: data.date,
      daysEarly: Number(data.daysEarly ?? 0),
      daysLate: typeof data.daysLate === "number" ? data.daysLate : null,
      ...(RoutineGoalModel.toOccurrenceGoal(data.goal)
        ? { goal: RoutineGoalModel.toOccurrenceGoal(data.goal) }
        : {}),
      kind: data.kind === "OFF_SCHEDULE" ? "OFF_SCHEDULE" : "DUE",
      mark: data.mark ? RoutineHistoryModel.toMark(data.mark as Json) : null,
      ownerUserId: text(data.ownerUserId),
      reason:
        data.reason === "BEFORE_SCHEDULE_CHANGE" || data.reason === "NOT_DUE"
          ? data.reason
          : null,
      state: data.state as RoutineOccurrenceState,
    };
  }

  static toHistory(data: Json): RoutineTaskHistory {
    const range = (data.range ?? {}) as Json;
    const routine = (data.routine ?? {}) as Json;
    const task = (data.task ?? {}) as Json;
    const people = (data.people ?? {}) as Record<string, Json>;

    return {
      countFrom: String(data.countFrom ?? ""),
      days: ((data.days as Json[]) ?? [])
        .map((day) => RoutineHistoryModel.toDay(day))
        .filter((day): day is RoutineHistoryDay => day !== null),
      // Spec 191: the 30 day chart of a goal task.
      ...(RoutineGoalModel.toSeries(data.goalSeries)
        ? { goalSeries: RoutineGoalModel.toSeries(data.goalSeries) }
        : {}),
      month: String(data.month ?? ""),
      people: Object.fromEntries(
        Object.entries(people).map(([id, person]) => [
          id,
          {
            kind: person.kind === "VIEWER" ? "VIEWER" : "MEMBER",
            name: String(person.name ?? ""),
          },
        ]),
      ),
      range: {
        firstMonth: String(range.firstMonth ?? ""),
        lastMonth: String(range.lastMonth ?? ""),
      },
      routine: {
        ...RoutineOccurrenceModel.toRef(routine),
        id: String(routine.id),
      },
      stats: data.stats
        ? RoutineHistoryModel.toStats(data.stats as Json)
        : null,
      task: {
        ...RoutineTaskModel.toTask(task),
        archivedOn: text(task.archivedOn),
      },
      timeZone: String(data.timeZone ?? ""),
      today: String(data.today ?? ""),
    };
  }

  static toMark(data: Json): RoutineHistoryMark {
    return {
      doneById: text(data.doneById),
      doneOn: String(data.doneOn ?? ""),
      markedAt: String(data.markedAt ?? ""),
      markedById: text(data.markedById),
      note: text(data.note),
      skipReason: text(data.skipReason),
      skipReasonKey: SKIP_REASONS.includes(data.skipReasonKey as never)
        ? (data.skipReasonKey as RoutineSkipReason)
        : null,
      status: data.status === "SKIPPED" ? "SKIPPED" : "DONE",
      turnUserId: text(data.turnUserId),
    };
  }

  static toStats(data: Json): RoutineHistoryStats {
    const streak = (data.streak ?? {}) as Json;
    const record = (data.record ?? {}) as Json;
    const period = (data.period ?? {}) as Json;

    return {
      closedInLookback: Number(data.closedInLookback ?? 0),
      coveredCount:
        typeof data.coveredCount === "number" ? data.coveredCount : null,
      doers: Array.isArray(data.doers)
        ? (data.doers as Json[]).map((doer) => ({
            count: Number(doer.count ?? 0),
            former: doer.former === true,
            name: String(doer.name ?? ""),
            userId: text(doer.userId),
          }))
        : null,
      period: {
        cutByCountFrom: period.cutByCountFrom === true,
        done: Number(period.done ?? 0),
        from: String(period.from ?? ""),
        key: PERIODS.includes(period.key as RoutineHistoryPeriod)
          ? (period.key as RoutineHistoryPeriod)
          : "30D",
        missed: Number(period.missed ?? 0),
        rate: typeof period.rate === "number" ? period.rate : null,
        skipped: Number(period.skipped ?? 0),
        to: String(period.to ?? ""),
        unit: period.unit === "WEEK" ? "WEEK" : "OCCURRENCE",
      },
      record: {
        capped: record.capped === true,
        from: text(record.from),
        length: Number(record.length ?? 0),
        to: text(record.to),
      },
      streak: {
        brokenOn: text(streak.brokenOn),
        capped: streak.capped === true,
        current: Number(streak.current ?? 0),
        since: text(streak.since),
      },
    };
  }
}

function text(value: unknown): null | string {
  return typeof value === "string" ? value : null;
}

export default RoutineHistoryModel;
