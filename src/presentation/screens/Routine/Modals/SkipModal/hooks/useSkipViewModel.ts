import { useEffect, useMemo, useState } from "react";

import { useCases } from "@application/useCases";
import {
  ROUTINE_SKIP_REASON_MAX,
  RoutineSkipReason,
} from "@domain/entities/routine/RoutineEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import { useMutation } from "@infrastructure/fetcher";
import { useLocaleTag, useTranslation } from "@presentation/i18n";
import { TranslationKeys } from "@presentation/i18n/types";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import invalidateRoutines from "@screens/Routine/hooks/invalidateRoutines";
import useMembersByUser from "@screens/Routine/hooks/useMembersByUser";
import useOccurrenceParam from "@screens/Routine/hooks/useOccurrenceParam";
import useRoutineQuery from "@screens/Routine/hooks/useRoutineQuery";
import { formatShortDay } from "@screens/Routine/models/OccurrenceUIModel";
import { routineErrorKey } from "@screens/Routine/models/routineErrors";
import {
  routineFrequencySummary,
  routineTimeLabel,
} from "@screens/Routine/models/routineSummary";

export type SkipVM = ReturnType<typeof useSkipViewModel>;

export default useSkipViewModel;

const REASONS: { key: RoutineSkipReason; label: TranslationKeys }[] = [
  { key: "NO_TIME", label: "routines.skip.noTime" },
  { key: "NOT_NEEDED", label: "routines.skip.notNeeded" },
  { key: "TRAVELING", label: "routines.skip.traveling" },
];

// Spec 174 FR 15: skips one occurrence with an optional reason chip and/or a text of up to 200 characters.
function useSkipViewModel() {
  const { t } = useTranslation();
  const languageTag = useLocaleTag();
  const { closeModal } = useModalNavigation();
  const { isLoading, occurrence, params, ref } = useOccurrenceParam();
  const detail = useRoutineQuery(
    occurrence?.routineId ?? params.routineId,
  ).data;
  const [reasonKey, setReasonKey] = useState<RoutineSkipReason>();
  const [text, setText] = useState("");
  const isFamily = ref?.owner.type === OwnerType.FAMILY;
  const members = useMembersByUser(isFamily && ref ? [ref.owner.id] : []);

  const skip = useMutation({
    cacheKey: [useCases.setRoutineMarkUseCase.uniqueName],
    fetch: async (params: {
      dueDate: string;
      skipReason?: string;
      skipReasonKey?: RoutineSkipReason;
      taskId: string;
    }) =>
      useCases.setRoutineMarkUseCase.execute({
        dueDate: params.dueDate,
        input: {
          skipReason: params.skipReason,
          skipReasonKey: params.skipReasonKey,
          status: "SKIPPED",
        },
        taskId: params.taskId,
      }),
  });

  useEffect(() => {
    if (skip.status === "success") {
      void invalidateRoutines({ stock: true });
      closeModal();
    }
  }, [skip.status]);

  const task = detail?.tasks.find(
    (candidate) => candidate.id === occurrence?.taskId,
  );
  const summaryContext = useMemo(() => ({ languageTag, t }), [languageTag, t]);
  const names = (occurrence?.task.assigneeIds ?? []).map(
    (id) => members.get(id)?.name ?? t("routines.formerMember"),
  );

  function assigneesLine(): string {
    if (!isFamily) {
      return "";
    }

    if (names.length === 0) {
      return t("routines.skip.anyMember");
    }

    return t(
      names.length > 1
        ? "routines.skip.assigneesAny"
        : "routines.skip.assignees",
      { names: names.join(", ") },
    );
  }

  return {
    assigneesLine: assigneesLine(),
    counter: t("routines.skip.counter", { count: text.length }),
    errorKey: skip.error ? routineErrorKey(skip.error) : undefined,
    frequencyLine: task
      ? t("routines.skip.frequency", {
          summary: routineFrequencySummary(
            task.frequency,
            task.startDate,
            summaryContext,
          ).toLowerCase(),
        })
      : "",
    isLoading,
    isSaving: skip.isFetching,
    name: occurrence?.task.name ?? "",
    occurrenceLine: occurrence
      ? t("routines.skip.occurrence", {
          date: formatShortDay(occurrence.dueDate, t),
          time: routineTimeLabel(occurrence.task.time, t),
        })
      : "",
    onCancel: closeModal,
    onReasonChange: (values: string[]) => {
      const next = values.find((value) => value !== reasonKey);

      setReasonKey(next as RoutineSkipReason | undefined);
    },
    onSubmit: () => {
      if (!occurrence) {
        return;
      }

      skip.mutate({
        dueDate: occurrence.dueDate,
        skipReason: text,
        skipReasonKey: reasonKey,
        taskId: occurrence.taskId,
      });
    },
    onTextChange: (value: string) =>
      setText(value.slice(0, ROUTINE_SKIP_REASON_MAX)),
    reasonKey,
    reasons: REASONS.map((reason) => ({
      key: reason.key,
      label: t(reason.label),
    })),
    routine: ref
      ? {
          icon: ref.icon,
          line:
            ref.owner.name !== ""
              ? `${ref.name} · ${ref.owner.name}`
              : ref.name,
          tile: ref.color,
        }
      : undefined,
    text,
  };
}
