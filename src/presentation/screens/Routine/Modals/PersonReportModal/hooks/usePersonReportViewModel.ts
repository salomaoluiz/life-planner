import { router, useLocalSearchParams } from "expo-router";
import { useMemo, useState } from "react";

import { useUser } from "@application/providers/user";
import {
  RoutinePersonFilter,
  RoutineReportKind,
} from "@domain/entities/routine/RoutineEntities";
import { useLocaleTag, useTranslation } from "@presentation/i18n";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import useRoutinePersonReport from "@screens/Routine/hooks/useRoutinePersonReport";

import PersonReportUIModel from "../models/PersonReportUIModel";

export type PersonReportVM = ReturnType<typeof usePersonReportViewModel>;

// Spec 183 FR 21-23: the occurrences of one person. The route params carry the card key, the period and the owner; the filter
// is part of the query key while the counts of the chips come from the response (they never depend on the filter).
// A route param that is absent or empty reads as "not given".
function blank(value: string | undefined): string | undefined {
  if (!value) {
    return undefined;
  }

  return value;
}

function usePersonReportViewModel() {
  const { t } = useTranslation();
  const languageTag = useLocaleTag();
  const { closeModal } = useModalNavigation();
  const meId = useUser().data?.profile?.id ?? "";
  const params = useLocalSearchParams<{
    ownerId?: string;
    period?: string;
    start?: string;
    userKey?: string;
  }>();
  const [filter, setFilter] = useState<RoutinePersonFilter>("ALL");
  const period: RoutineReportKind =
    params.period === "MONTH" ? "MONTH" : "WEEK";
  const query = useRoutinePersonReport({
    enabled: !!params.userKey,
    filter,
    ownerId:
      params.ownerId && params.ownerId !== "ALL" ? params.ownerId : undefined,
    period,
    start: blank(params.start),
    userKey: params.userKey ?? "",
  });
  const data = query.data;
  const model = useMemo(
    () =>
      data
        ? new PersonReportUIModel(data, { languageTag, meId, t })
        : undefined,
    [data, languageTag, meId, t],
  );

  return {
    errorKey:
      query.error && !data
        ? ("routines.personReport.error" as const)
        : undefined,
    filter,
    isLoading: query.isFetching && !data,
    model,
    onClose: closeModal,
    onFilter: setFilter,
    // The modal closes first, then the history opens one tick later (a push right after a close is lost).
    onItem: (taskId: string, dueDate: string) => {
      closeModal();
      setTimeout(() => {
        router.push(
          `/routines/tasks/${taskId}/history?month=${dueDate.slice(0, 7)}` as never,
        );
      }, 0);
    },
    onRetry: async () => query.refetch(),
    refreshing: query.isFetching && !!data,
  };
}

export default usePersonReportViewModel;
