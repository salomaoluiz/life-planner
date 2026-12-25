import { useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useState } from "react";

import { routineKeys } from "@application/queryKeys/routineKeys";
import { useCases } from "@application/useCases";
import {
  ROUTINE_SKIP_REASON_MAX,
  RoutineOverdue,
  RoutineSkipReason,
} from "@domain/entities/routine/RoutineEntities";
import {
  routineClockIn,
  routineEffectiveState,
} from "@domain/services/routine/routineOccurrence";
import { getCachedFetcherData, useMutation } from "@infrastructure/fetcher";
import { useTranslation } from "@presentation/i18n";
import { TranslationKeys } from "@presentation/i18n/types";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import invalidateRoutines from "@screens/Routine/hooks/invalidateRoutines";
import useRoutineOverdue from "@screens/Routine/hooks/useRoutineOverdue";
import { formatShortDay } from "@screens/Routine/models/OccurrenceUIModel";
import { routineErrorKey } from "@screens/Routine/models/routineErrors";

export type SkipAllVM = ReturnType<typeof useSkipAllViewModel>;

export default useSkipAllViewModel;

const REASONS: { key: RoutineSkipReason; label: TranslationKeys }[] = [
  { key: "NO_TIME", label: "routines.skip.noTime" },
  { key: "NOT_NEEDED", label: "routines.skip.notNeeded" },
  { key: "TRAVELING", label: "routines.skip.traveling" },
];

// Spec 179 FR 14: skips every open date of one task at once (all or nothing), with the same reason. The dates come from
// the route (`dueDates`, comma separated); their state ("Missed" / "Overdue") from the overdue read the screen cached.
function useSkipAllViewModel() {
  const { t } = useTranslation();
  const { closeModal } = useModalNavigation();
  const params = useLocalSearchParams<{
    dueDates?: string;
    ownerId?: string;
    routineId?: string;
    taskId?: string;
  }>();
  const taskId = params.taskId ?? "";
  const dates = useMemo(
    () => (params.dueDates ?? "").split(",").filter(Boolean).sort(),
    [params.dueDates],
  );
  const cached = getCachedFetcherData<RoutineOverdue>(
    routineKeys.overdues(),
  ).find((read) =>
    [...read.overdue, ...read.missed].some((item) => item.taskId === taskId),
  );
  const query = useRoutineOverdue({ enabled: !cached });
  const overdue = cached ?? query.data;
  const items = [
    ...(overdue?.overdue ?? []),
    ...(overdue?.missed ?? []),
  ].filter((item) => item.taskId === taskId);
  const [unchecked, setUnchecked] = useState<string[]>([]);
  const [reasonKey, setReasonKey] = useState<RoutineSkipReason>();
  const [text, setText] = useState("");

  const skip = useMutation({
    cacheKey: [useCases.skipTaskMarksBatchUseCase.uniqueName],
    fetch: async (input: {
      dueDates: string[];
      skipReason?: string;
      skipReasonKey?: RoutineSkipReason;
    }) => useCases.skipTaskMarksBatchUseCase.execute({ ...input, taskId }),
  });

  useEffect(() => {
    if (skip.status === "success") {
      void invalidateRoutines({ stock: true });
      closeModal();
    }
  }, [skip.status]);

  // A date that stopped being valid (marked meanwhile) is refused: the read refreshes and the list loses it.
  useEffect(() => {
    if (skip.error) {
      void invalidateRoutines({ stock: true });
    }
  }, [skip.error]);

  const clock = routineClockIn(overdue?.timeZone, new Date());
  const rows = dates.map((dueDate) => {
    const item = items.find((candidate) => candidate.dueDate === dueDate);
    const missed = item
      ? routineEffectiveState(item, clock) === "MISSED"
      : false;

    return {
      checked: !unchecked.includes(dueDate),
      date: formatShortDay(dueDate, t),
      dueDate,
      state: t(
        missed
          ? "routines.skipAll.state.missed"
          : "routines.skipAll.state.overdue",
      ),
    };
  });
  const selected = rows.filter((row) => row.checked);
  const taskName = items[0]?.task.name ?? "";

  return {
    canSubmit: selected.length > 0 && !skip.isFetching,
    counter: t("routines.skip.counter", { count: text.length }),
    dateLabel: t("routines.skipAll.dates", {
      selected: selected.length,
      total: rows.length,
    }),
    errorKey: skip.error ? routineErrorKey(skip.error) : undefined,
    isLoading: !overdue && query.isFetching,
    isSaving: skip.isFetching,
    onCancel: closeModal,
    onReasonChange: (values: string[]) => {
      const next = values.find((value) => value !== reasonKey);

      setReasonKey(next as RoutineSkipReason | undefined);
    },
    onSubmit: () => {
      if (selected.length === 0) {
        return;
      }

      skip.mutate({
        dueDates: selected.map((row) => row.dueDate),
        skipReason: text.trim() === "" ? undefined : text.trim(),
        skipReasonKey: reasonKey,
      });
    },
    onTextChange: (value: string) =>
      setText(value.slice(0, ROUTINE_SKIP_REASON_MAX)),
    onToggle: (dueDate: string) =>
      setUnchecked((current) =>
        current.includes(dueDate)
          ? current.filter((value) => value !== dueDate)
          : [...current, dueDate],
      ),
    reasonKey,
    reasons: REASONS.map((reason) => ({
      key: reason.key,
      label: t(reason.label),
    })),
    rows,
    submitLabel: t("routines.skipAll.confirm", { count: selected.length }),
    taskName,
    text,
    title: t("routines.skipAll.title", { task: taskName }),
  };
}
