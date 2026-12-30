import {
  HOME_WEEK_LINES,
  RoutineHome,
} from "@domain/entities/routine/RoutineHomeEntities";
import {
  HomeRow,
  routineHomeRows,
} from "@domain/services/routine/routineHomeRows";
import { RoutineClock } from "@domain/services/routine/routineOccurrence";
import pluralKey from "@presentation/i18n/pluralKey";

import {
  buildRoutineHomeRow,
  HomeTranslate,
  RoutineHomeRowUIModel,
} from "./RoutineHomeRowUIModel";

export interface RoutineHomeWeekLineUIModel {
  // "2 of 3"
  count: string;
  dotTint?: string;
  // "Week: Gym" (the phone line); `name` alone is the web line under the "Week" label
  label: string;
  name: string;
  taskId: string;
}

// Spec 181 section 8: the section of the Home. `null` = no section at all (FR 13).
export interface RoutinesHomeSectionUIModel {
  allDoneCount: string;
  moreLabel: null | string;
  needsYou: { overdue: null | string; requests: null | string };
  progressLabel: string;
  ratio: number;
  rows: RoutineHomeRowUIModel[];
  state: "ALL_DONE" | "LIST" | "NOTHING_TODAY";
  tomorrowLabel: string;
  weekLines: RoutineHomeWeekLineUIModel[];
  weekMore: null | string;
}

export function buildRoutinesHomeSection(input: {
  clock: RoutineClock;
  home: RoutineHome;
  // The ticked rows that still linger (struck through) before leaving.
  struck: HomeRow["row"][];
  t: HomeTranslate;
}): null | RoutinesHomeSectionUIModel {
  const { clock, home, struck, t } = input;

  if (!home.hasRoutines) {
    return null;
  }

  const { summary } = home;
  const closed = summary.done + summary.skipped;
  const { moreCount, rows } = routineHomeRows({
    clock,
    pending: home.pending,
    pendingTotal: home.pendingTotal,
    struck,
  });
  // A row that is still struck keeps the list (the last tick must not collapse the card under the toast).
  const state = stateOf(summary.due, closed, struck.length);
  const weekLines = home.weekGoals.slice(0, HOME_WEEK_LINES).map((goal) => ({
    count: t("home.routines.weekGoalCount", {
      done: goal.done,
      target: goal.target,
    }),
    dotTint: home.routines[goal.routineId]?.color || undefined,
    label: t("home.routines.weekGoal", { task: goal.name }),
    name: goal.name,
    taskId: goal.taskId,
  }));
  const weekExtra = home.weekGoalsTotal - HOME_WEEK_LINES;

  return {
    allDoneCount: t("home.routines.allDoneCount", {
      done: closed,
      due: summary.due,
    }),
    moreLabel:
      state === "LIST" && moreCount > 0
        ? t("home.routines.more", { count: moreCount })
        : null,
    needsYou: {
      overdue:
        summary.myOverdue > 0
          ? t(pluralKey("home.routines.overdueLine", summary.myOverdue), {
              count: summary.myOverdue,
            })
          : null,
      requests:
        summary.incomingRequests > 0
          ? t(
              pluralKey("home.routines.requestsLine", summary.incomingRequests),
              { count: summary.incomingRequests },
            )
          : null,
    },
    progressLabel: t("home.routines.progress", {
      done: summary.done,
      due: summary.due,
    }),
    ratio: summary.due > 0 ? Math.min(1, Math.max(0, closed / summary.due)) : 0,
    rows:
      state === "LIST"
        ? rows.map((row) => buildRoutineHomeRow(row, home.routines, t))
        : [],
    state,
    tomorrowLabel:
      summary.tomorrowDue > 0
        ? t("home.routines.tomorrow", { count: summary.tomorrowDue })
        : t("home.routines.tomorrowNone"),
    weekLines,
    weekMore:
      weekExtra > 0
        ? t(pluralKey("home.routines.weekMore", weekExtra), {
            count: weekExtra,
          })
        : null,
  };
}

function stateOf(
  due: number,
  closed: number,
  struck: number,
): RoutinesHomeSectionUIModel["state"] {
  if (due === 0) {
    return "NOTHING_TODAY";
  }

  return closed >= due && struck === 0 ? "ALL_DONE" : "LIST";
}
