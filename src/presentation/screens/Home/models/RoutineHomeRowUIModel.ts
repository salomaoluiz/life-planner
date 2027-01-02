import { RoutineHomeRoutine } from "@domain/entities/routine/RoutineHomeEntities";
import { formatGoalAmount } from "@domain/services/routine/routineGoalAmount";
import { HomeRow } from "@domain/services/routine/routineHomeRows";
import { TranslationKeys } from "@presentation/i18n/types";
import { goalPct } from "@screens/Routine/models/GoalUIModel";
import { goalUnitText } from "@screens/Routine/models/goalUnitText";

export type HomeTranslate = (
  key: TranslationKeys,
  params?: Record<string, unknown>,
) => string;

// Spec 181 FR 7: one row of the card. The user's own name never appears.
export interface RoutineHomeRowUIModel {
  anyMember: boolean;
  anyMemberLabel: string;
  checkLabel: string;
  // The routine color of the data (undefined = the kit accent).
  dotTint?: string;
  dueDate: string;
  // Spec 191 FR 18: a goal row shows "5 de 8 copos", a thin bar and "+step" in place of the circle; null on the other rows.
  goal: null | {
    addLabel: string;
    done: boolean;
    pct: number;
    progress: string;
    stepLabel: string;
    undoLabel: string;
  };
  name: string;
  overdue: boolean;
  // Spec 189 FR 24: "N pts" on a pending row, the green "+N" on the ticked one; null without points.
  points: null | { done: boolean; label: string };
  routineLine: string;
  // Spec 186 FR 17: the word of the worst linked item ("Out of stock" over "Low stock"); null = nothing to warn about.
  stock: null | { label: string; state: "LOW" | "OUT" };
  struck: boolean;
  taskId: string;
  timeLabel: string;
}

const PERIOD_KEYS = {
  AFTERNOON: "home.routines.period.afternoon",
  EVENING: "home.routines.period.evening",
  MORNING: "home.routines.period.morning",
} as const satisfies Record<string, TranslationKeys>;

export function buildRoutineHomeRow(
  item: HomeRow,
  routines: Record<string, RoutineHomeRoutine>,
  t: HomeTranslate,
  languageTag = "en-US",
): RoutineHomeRowUIModel {
  const { row } = item;
  const routine = routines[row.routineId];
  const routineName = routine?.name ?? "";
  const time = row.time;
  const period =
    time.kind === "PERIOD" ? t(PERIOD_KEYS[time.period]).toLowerCase() : "";
  const overdue = row.state === "OVERDUE";

  return {
    anyMember: row.anyMember,
    anyMemberLabel: t("home.routines.anyMember"),
    checkLabel: t(
      item.struck ? "home.routines.undoTask" : "home.routines.markDone",
      { task: row.name },
    ),
    dotTint: routine?.color || undefined,
    dueDate: row.dueDate,
    goal: row.goal ? goalOf(row.goal, item.struck, t, languageTag) : null,
    name: row.name,
    overdue,
    points:
      row.points === undefined
        ? null
        : {
            done: item.struck,
            label: t(
              item.struck
                ? "routines.points.row.plus"
                : "routines.points.row.pts",
              { count: row.points },
            ),
          },
    routineLine:
      period && routineName
        ? t("home.routines.routineLine", { period, routine: routineName })
        : routineName || period,
    stock: stockWarning(row.stockItems, t),
    struck: item.struck,
    taskId: row.taskId,
    timeLabel: timeLabelOf(row, overdue, t),
  };
}

// Spec 191 FR 18: the progress of a goal row, "Undo" for the 4 s it lingers after reaching the goal.
function goalOf(
  goal: NonNullable<HomeRow["row"]["goal"]>,
  struck: boolean,
  t: HomeTranslate,
  languageTag: string,
): NonNullable<RoutineHomeRowUIModel["goal"]> {
  const total = struck ? Math.max(goal.total, goal.goal) : goal.total;
  const progress = t("routines.goal.progress", {
    goal: formatGoalAmount(goal.goal, languageTag),
    total: formatGoalAmount(total, languageTag),
    unit: goalUnitText(t, goal, goal.goal),
  });

  return {
    addLabel: t("routines.goal.addA11y", {
      step: formatGoalAmount(goal.step, languageTag),
      unit: goalUnitText(t, goal, goal.step),
    }),
    done: struck,
    pct: goalPct(total, goal.goal),
    progress: struck ? `${progress} ${t("routines.goal.done")}` : progress,
    stepLabel: `+${formatGoalAmount(goal.step, languageTag)}`,
    undoLabel: t("routines.goal.undo"),
  };
}

function stockWarning(
  items: HomeRow["row"]["stockItems"],
  t: HomeTranslate,
): RoutineHomeRowUIModel["stock"] {
  if (items.length === 0) {
    return null;
  }

  return items.some((item) => item.state === "OUT")
    ? { label: t("routines.stock.badge.out"), state: "OUT" }
    : { label: t("routines.stock.badge.low"), state: "LOW" };
}

function timeLabelOf(
  row: HomeRow["row"],
  overdue: boolean,
  t: HomeTranslate,
): string {
  if (overdue) {
    return t("home.routines.overdue");
  }

  if (row.time.kind === "EXACT") {
    return row.time.time;
  }

  return row.time.kind === "PERIOD"
    ? t(PERIOD_KEYS[row.time.period])
    : t("home.routines.anyTime");
}
