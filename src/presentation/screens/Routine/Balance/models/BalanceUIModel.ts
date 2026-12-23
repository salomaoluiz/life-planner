import {
  RoutineBalance,
  RoutineBalanceMember,
  RoutineBalanceTask,
  RoutineSuggestion,
} from "@domain/entities/routine/RoutineEntities";
import { TranslationKeys } from "@presentation/i18n/types";
import { Translate } from "@screens/Routine/models/routineSummary";

export interface BalanceTaskUI {
  how: string;
  id: string;
  name: string;
  points: number;
  routineName: string;
  times: string;
  weightLabel: string;
}

export interface BalanceUI {
  empty: boolean;
  emptyReason: "balanced" | "noMove" | null;
  // 0..1 position of the family average on the bars.
  meanLabel: string;
  meanRatio: number;
  people: PersonUI[];
  readOnly: boolean;
  showDone: boolean;
  showPlanned: boolean;
  // Past weeks and archived families show no suggestions card at all.
  showSuggestions: boolean;
  status: null | StatusUI;
  suggestions: SuggestionUI[];
  unassigned: null | UnassignedUI;
}

export interface BalanceUIInput {
  languageTag: string;
  meId: string;
  t: Translate;
}

export interface PersonUI {
  barA11y: string;
  countLabel: string;
  done: number;
  doneRatio: number;
  doneText: string;
  id: string;
  isMe: boolean;
  name: string;
  photoUrl?: string;
  planned: number;
  plannedRatio: number;
  tasks: BalanceTaskUI[];
}

export interface StatusUI {
  kind: "balanced" | "past" | "unbalanced";
  text: null | string;
  title: string;
}

export interface SuggestionUI {
  a11y: string;
  diff: string;
  from: string;
  fromUserId: string;
  meta: string;
  metaShort: string;
  points: number;
  task: string;
  taskId: string;
  to: string;
  toUserId: string;
}

export interface UnassignedUI {
  hint: string;
  points: number;
  tasks: string[];
  title: string;
}

const SCALE_HEADROOM = 1.1;

// Spec 176 FR 13: the Split screen as strings and ratios (the weeks of the API, read by phase).
export function toBalanceUI(
  balance: RoutineBalance,
  input: BalanceUIInput,
): BalanceUI {
  const { languageTag, meId, t } = input;
  const phase = balance.week.phase;
  const showPlanned = phase !== "PAST";
  const showDone = phase !== "FUTURE";
  function nameOf(member: { name: string; userId: string }) {
    return member.userId === meId
      ? t("routines.today.you")
      : member.name || t("routines.balance.member");
  }
  const names = new Map(
    balance.members.map((member) => [member.userId, nameOf(member)]),
  );
  function number(value: number) {
    return new Intl.NumberFormat(languageTag, {
      maximumFractionDigits: 1,
    }).format(value);
  }
  // The bars scale to the largest planned (or done, on a past week) load plus a tenth.
  const largest = Math.max(
    0,
    ...balance.members.map((member) =>
      showPlanned ? member.planned : member.done,
    ),
  );
  const scale = largest * SCALE_HEADROOM;
  function ratio(value: number) {
    return scale > 0 ? Math.min(1, value / scale) : 0;
  }
  const people = balance.members.map((member) =>
    toPerson(member, {
      meId,
      name: names.get(member.userId) ?? "",
      number,
      ratio,
      t,
    }),
  );
  const status = toStatus(balance, { names, number, t });
  const readOnly = balance.readOnly;
  const showSuggestions = phase !== "PAST" && !readOnly;
  const noTasks =
    phase !== "PAST" &&
    balance.members.every((member) => member.taskCount === 0) &&
    balance.unassigned.tasks.length === 0;

  return {
    empty: noTasks,
    emptyReason: emptyReasonOf(balance, showSuggestions),
    meanLabel: balance.balance ? number(balance.balance.mean) : "",
    meanRatio: balance.balance ? ratio(balance.balance.mean) : 0,
    people,
    readOnly,
    showDone,
    showPlanned,
    showSuggestions,
    status,
    suggestions: showSuggestions
      ? balance.suggestions.map((item) => toSuggestion(item, { names, t }))
      : [],
    unassigned: toUnassigned(balance, { names, t }),
  };
}

function emptyReasonOf(
  balance: RoutineBalance,
  showSuggestions: boolean,
): BalanceUI["emptyReason"] {
  if (balance.suggestions.length > 0 || !showSuggestions) {
    return null;
  }

  return balance.balance?.balanced ? "balanced" : "noMove";
}

function toPerson(
  member: RoutineBalanceMember,
  helpers: {
    meId: string;
    name: string;
    number: (value: number) => string;
    ratio: (value: number) => number;
    t: Translate;
  },
): PersonUI {
  const { meId, name, ratio, t } = helpers;
  const countLabel = t(
    member.taskCount === 1
      ? "routines.balance.taskCount_one"
      : "routines.balance.taskCount_other",
    { count: member.taskCount },
  );
  const doneText = t("routines.balance.donePts", { points: member.done });

  return {
    barA11y: t("routines.balance.barA11y", {
      done: member.done,
      name,
      planned: member.planned,
    }),
    countLabel,
    done: member.done,
    doneRatio: ratio(member.done),
    doneText,
    id: member.userId,
    isMe: member.userId === meId,
    name,
    planned: member.planned,
    plannedRatio: ratio(member.planned),
    tasks: member.tasks.map((task) => toTask(task, t)),
  };
}

function toStatus(
  balance: RoutineBalance,
  helpers: {
    names: Map<string, string>;
    number: (value: number) => string;
    t: Translate;
  },
): null | StatusUI {
  const { names, number, t } = helpers;
  const status = balance.balance;

  if (balance.week.phase === "PAST") {
    return { kind: "past", text: null, title: t("routines.balance.pastWeek") };
  }

  if (!status) {
    return null;
  }

  const ranked = [...balance.members].sort((a, b) => b.planned - a.planned);
  const highest = ranked[0];
  const lowest = ranked[ranked.length - 1];

  if (status.balanced || !highest || !lowest) {
    return {
      kind: "balanced",
      text: t("routines.balance.diffBalanced", {
        spread: status.spread,
        tol: number(status.tolerance),
      }),
      title: t("routines.balance.balanced"),
    };
  }

  return {
    kind: "unbalanced",
    text: t("routines.balance.diff", {
      max: names.get(highest.userId) ?? "",
      maxPts: highest.planned,
      min: names.get(lowest.userId) ?? "",
      minPts: lowest.planned,
      spread: status.spread,
      tol: number(status.tolerance),
    }),
    title: t("routines.balance.unbalanced"),
  };
}

function toSuggestion(
  item: RoutineSuggestion,
  helpers: { names: Map<string, string>; t: Translate },
): SuggestionUI {
  const { names, t } = helpers;
  const from = names.get(item.fromUserId) ?? t("routines.balance.member");
  const to = names.get(item.toUserId) ?? t("routines.balance.member");

  return {
    a11y: t("routines.balance.applyA11y", { from, task: item.taskName, to }),
    diff: t("routines.balance.moveDiff", {
      after: item.spreadAfter,
      before: item.spreadBefore,
    }),
    from,
    fromUserId: item.fromUserId,
    meta: t("routines.balance.moveMeta", {
      count: item.occurrences,
      points: item.points,
      weight: item.weight,
    }),
    metaShort: t("routines.balance.moveMetaShort", {
      after: item.spreadAfter,
      before: item.spreadBefore,
      count: item.occurrences,
      weight: item.weight,
    }),
    points: item.points,
    task: item.taskName,
    taskId: item.taskId,
    to,
    toUserId: item.toUserId,
  };
}

function toTask(task: RoutineBalanceTask, t: Translate): BalanceTaskUI {
  return {
    how: t(
      task.via === "ROTATION"
        ? "routines.balance.via.ROTATION"
        : "routines.balance.via.ASSIGNEE",
    ),
    id: task.taskId,
    name: task.name,
    points: task.points,
    routineName: task.routineName,
    times: `${task.occurrences}×`,
    weightLabel: t("routines.tasks.form.weight.selected", {
      label: t(`routines.tasks.form.weight.${task.weight}` as TranslationKeys),
      weight: task.weight,
    }),
  };
}

function toUnassigned(
  balance: RoutineBalance,
  helpers: { names: Map<string, string>; t: Translate },
): null | UnassignedUI {
  const { names, t } = helpers;
  const { planned, tasks } = balance.unassigned;

  if (tasks.length === 0) {
    return null;
  }

  return {
    hint: t("routines.balance.unassignedHint"),
    points: planned,
    tasks: tasks.map((task) =>
      t("routines.balance.unassignedTask", {
        count: task.occurrences,
        name: task.name,
        people:
          task.assigneeIds.length === 0
            ? t("routines.tasks.form.load.any")
            : task.assigneeIds
                .map((id) => names.get(id) ?? t("routines.balance.member"))
                .join(t("routines.balance.orJoiner")),
        weight: task.weight,
      }),
    ),
    title: t("routines.balance.unassigned", { points: planned }),
  };
}
