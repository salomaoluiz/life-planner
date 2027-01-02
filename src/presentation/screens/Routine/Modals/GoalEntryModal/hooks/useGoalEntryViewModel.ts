import { useLocalSearchParams } from "expo-router";
import { useState } from "react";

import { routineKeys } from "@application/queryKeys/routineKeys";
import { RoutineGoalDayView } from "@domain/entities/routine/RoutineGoalEntities";
import {
  formatGoalAmount,
  goalScaleFor,
} from "@domain/services/routine/routineGoalAmount";
import { updateCachedFetcherData } from "@infrastructure/fetcher";
import { useLocaleTag, useTranslation } from "@presentation/i18n";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import useGoalDay from "@screens/Routine/hooks/useGoalDay";
import useGoalEntryMutations from "@screens/Routine/hooks/useGoalEntryMutations";
import useIsOnline from "@screens/Routine/hooks/useIsOnline";
import { localToday } from "@screens/Routine/models/dates";
import { capitalize, goalUnitText } from "@screens/Routine/models/goalUnitText";
import {
  formatClockTime,
  formatShortDay,
} from "@screens/Routine/models/OccurrenceUIModel";
import { routineErrorKey } from "@screens/Routine/models/routineErrors";

import {
  amountIssue,
  barPct,
  chipRows,
  dayPills,
  entryRows,
  parseTyped,
} from "../models/goalEntryUIModel";

export type GoalEntryVM = ReturnType<typeof useGoalEntryViewModel>;

export default useGoalEntryViewModel;

// The optimistic look of the open day (the reads behind it are patched by the mutations).
function patchView(
  taskId: string,
  dueDate: string,
  update: (view: RoutineGoalDayView) => RoutineGoalDayView,
) {
  updateCachedFetcherData<RoutineGoalDayView>(
    routineKeys.goalDay(taskId, dueDate),
    update,
  );
}

// Spec 191 FR 8-10, 17: the entries of one day of a goal task. The day pills reach 7 days back; chips log at once, the typed
// amount logs with "Log" (disabled while empty or 0); each entry can be deleted.
function useGoalEntryViewModel() {
  const { t } = useTranslation();
  const languageTag = useLocaleTag();
  const { closeModal } = useModalNavigation();
  const params = useLocalSearchParams<{
    dueDate?: string;
    routineName?: string;
    // The step of the button of the task: the entries read carries none, so the row hands it over (chips are step x 1, 2, 3, 5).
    step?: string;
    taskId?: string;
    taskName?: string;
  }>();
  const taskId = params.taskId ?? "";
  const step = Number(params.step) > 0 ? Number(params.step) : 1;
  const [date, setDate] = useState(params.dueDate ?? "");
  const [text, setText] = useState("");
  const [failed, setFailed] = useState(false);
  const online = useIsOnline();
  const query = useGoalDay({ dueDate: date, taskId });
  const view = query.data;
  const mutations = useGoalEntryMutations({
    notify: () => setFailed(true),
    today: view?.allowedDates[0] ?? localToday(),
  });
  const parsed = parseTyped(text, view);
  const issue = amountIssue(text, parsed);
  const unitWord = view ? capitalize(goalUnitText(t, view.day, 2)) : "";
  const canLog = (view?.day.canLog ?? false) && online;

  async function add(amount: number) {
    if (!view) {
      return;
    }

    setFailed(false);
    patchView(taskId, date, (current) => ({
      ...current,
      day: {
        ...current.day,
        entryCount: current.day.entryCount + 1,
        total: Math.round((current.day.total + amount) * 100) / 100,
      },
      entries: [
        ...current.entries,
        {
          amount,
          id: `local-${current.entries.length + 1}`,
          loggedAt: new Date().toISOString(),
        },
      ],
    }));
    await mutations.add({ amount, dueDate: date, taskId });
  }

  async function remove(entryId: string, amount: number) {
    setFailed(false);
    patchView(taskId, date, (current) => ({
      ...current,
      day: {
        ...current.day,
        entryCount: Math.max(0, current.day.entryCount - 1),
        total: Math.max(
          0,
          Math.round((current.day.total - amount) * 100) / 100,
        ),
      },
      entries: current.entries.filter((entry) => entry.id !== entryId),
    }));
    await mutations.remove(entryId, taskId, date, amount);
  }

  function amountErrorText(): string | undefined {
    if (issue === "SCALE") {
      return t("routines.goal.integerOnly", { unit: unitWord });
    }

    return issue === "RANGE" ? t("routines.errors.GOAL_INVALID") : undefined;
  }

  return {
    amountError: amountErrorText(),
    amountText: text,
    // The goal the bar reads (stored on the day) and the chips of the step of the task.
    barPct: view ? barPct(view) : 0,
    canLog,
    chips: view ? chipRows(step, languageTag) : [],
    dayPills: dayPills(view?.allowedDates ?? [], t, (day) =>
      formatShortDay(day, t),
    ),
    done: view ? view.day.total >= view.day.goal : false,
    entries: view
      ? entryRows(view, {
          formatTime: (instant) => formatClockTime(instant, languageTag),
          languageTag,
          t,
        })
      : [],
    errorKey: query.error && !view ? routineErrorKey(query.error) : undefined,
    failed,
    integerOnly: view ? goalScaleFor(view.day.unit) === 0 : false,
    isLoading: query.isFetching && !view,
    onAddChip: (amount: number) => void add(amount),
    onAmountChange: (value: string) => setText(value),
    onClose: closeModal,
    onDayChange: (day: string) => {
      setDate(day);
      setText("");
      setFailed(false);
    },
    online,
    onRemove: (entryId: string, amount: number) => void remove(entryId, amount),
    onRetry: async () => query.refetch(),
    onSubmit: () => {
      if (parsed.ok && canLog) {
        setText("");
        void add(parsed.value);
      }
    },
    selectedDate: date,
    submitDisabled: !parsed.ok || !canLog,
    subtitle: view
      ? t("routines.goal.modalSubtitle", {
          goal: formatGoalAmount(view.day.goal, languageTag),
          unit: goalUnitText(t, view.day, view.day.goal),
        })
      : (params.routineName ?? ""),
    taskName: params.taskName ?? "",
    total: view
      ? t("routines.goal.progress", {
          goal: formatGoalAmount(view.day.goal, languageTag),
          total: formatGoalAmount(view.day.total, languageTag),
          unit: goalUnitText(t, view.day, view.day.goal),
        })
      : "",
    unit: view ? goalUnitText(t, view.day, 2) : "",
    unitLabel: view ? goalUnitText(t, view.day, view.day.goal) : "",
    unitWord,
    view,
  };
}
