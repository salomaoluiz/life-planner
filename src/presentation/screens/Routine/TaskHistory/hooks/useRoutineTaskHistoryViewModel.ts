import { useIsFocused } from "@react-navigation/native";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useRef, useState } from "react";

import { useUser } from "@application/providers/user";
import { routineKeys } from "@application/queryKeys/routineKeys";
import { useCases } from "@application/useCases";
import { RoutineHistoryPeriod } from "@domain/entities/routine/RoutineEntities";
import { RoutineConsumption } from "@domain/entities/routine/RoutineStockEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import { refetchStaleFetcherData, useMutation } from "@infrastructure/fetcher";
import { useLocaleTag, useTranslation } from "@presentation/i18n";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import invalidateRoutines from "@screens/Routine/hooks/invalidateRoutines";
import { useRoutineFlash } from "@screens/Routine/hooks/routineFlash";
import { TodayToast } from "@screens/Routine/hooks/useOccurrenceMutations";
import useRoutineMembers from "@screens/Routine/hooks/useRoutineMembers";
import useRoutineTaskHistory from "@screens/Routine/hooks/useRoutineTaskHistory";
import useStockMarkResult from "@screens/Routine/hooks/useStockMarkResult";
import { localToday } from "@screens/Routine/models/dates";

import RoutineTaskHistoryUIModel from "../models/RoutineTaskHistoryUIModel";

export type RoutineTaskHistoryVM = ReturnType<
  typeof useRoutineTaskHistoryViewModel
>;

const HISTORY_MONTHS_BACK = 12;

// `YYYY-MM` inside [today - 12 months, today's month], else undefined.
export function validHistoryMonth(
  value: unknown,
  today: string,
): string | undefined {
  if (typeof value !== "string" || !/^\d{4}-(0[1-9]|1[0-2])$/.test(value)) {
    return undefined;
  }

  function index(month: string) {
    return Number(month.slice(0, 4)) * 12 + Number(month.slice(5, 7));
  }

  const distance = index(today.slice(0, 7)) - index(value);

  return distance >= 0 && distance <= HISTORY_MONTHS_BACK ? value : undefined;
}

// Spec 182: the history of one task. One read per month and period; the model turns it into tiles, cells and the day
// detail, the arrows and the chips only change the key. The period is a client choice, 30 days on every open (FR 16).
function useRoutineTaskHistoryViewModel() {
  const { month: monthParam, taskId } = useLocalSearchParams<{
    month?: string;
    taskId: string;
  }>();
  const isFocused = useIsFocused();
  const { t } = useTranslation();
  const languageTag = useLocaleTag();
  const { openModal } = useModalNavigation();
  const meId = useUser().data?.profile?.id ?? "";
  // Spec 183: the person report opens the history on the month of a due date; a month outside the 12 months of the API is
  // ignored (the current month opens).
  const [month, setMonth] = useState<string | undefined>(() =>
    validHistoryMonth(monthParam, localToday()),
  );
  const [period, setPeriod] = useState<RoutineHistoryPeriod>("30D");
  const [selected, setSelected] = useState<null | string>(null);
  const [actionError, setActionError] = useState(false);
  // Spec 186 FR 18: what a mark took out of the stock, said in a toast with an Undo (the ask modal hands it over as a flash).
  const stockResult = useStockMarkResult();
  const { dismiss: dismissFlash, flash } = useRoutineFlash();
  const [toast, setToast] = useState<null | TodayToast>(null);
  const toastId = useRef(0);
  const marked = useRef("");
  const query = useRoutineTaskHistory({
    enabled: !!taskId,
    month,
    period,
    taskId: taskId ?? "",
  });
  const data = query.data;
  const isFamily = data?.routine.owner.type === OwnerType.FAMILY;
  const members = useRoutineMembers(
    data?.routine.owner.type,
    data?.routine.owner.id,
  );
  const joinedIds = useMemo(
    () =>
      isFamily && !members.isLoading
        ? new Set(members.members.map((member) => member.userId))
        : undefined,
    [isFamily, members.isLoading, members.members],
  );
  const model = useMemo(
    () =>
      data
        ? new RoutineTaskHistoryUIModel(data, {
            joinedIds,
            languageTag,
            meId,
            t,
          })
        : undefined,
    [data, joinedIds, languageTag, meId, t],
  );

  const undo = useMutation({
    cacheKey: [useCases.deleteRoutineMarkUseCase.uniqueName],
    fetch: async (dueDate: string) =>
      useCases.deleteRoutineMarkUseCase.execute({ dueDate, taskId }),
  });
  const markDone = useMutation({
    cacheKey: [useCases.setRoutineMarkUseCase.uniqueName],
    fetch: async (dueDate: string) =>
      useCases.setRoutineMarkUseCase.execute({
        dueDate,
        input: { status: "DONE" },
        taskId,
      }),
  });

  function showStockToast(
    consumption: RoutineConsumption[],
    target: { dueDate: string; taskId: string },
    name: string,
  ) {
    const result = stockResult.toast(consumption);

    toastId.current += 1;
    setToast({
      durationMs: result?.durationMs,
      hint: result?.hint,
      id: toastId.current,
      message: result?.message ?? t("routines.markDone.toastDone", { name }),
      stock: result !== null,
      undo: () => {
        void useCases.deleteRoutineMarkUseCase
          .execute(target)
          .then(async () => invalidateRoutines({ stock: true }))
          .catch(() => setActionError(true));
      },
    });
  }

  // A flash from a modal opened here (the ask modal) is read and cleared by this screen.
  useEffect(() => {
    if (
      flash?.message !== "routines.markStock.toast" ||
      !flash.undo ||
      !flash.consumption
    ) {
      return;
    }

    showStockToast(flash.consumption, flash.undo, flash.name ?? "");
    dismissFlash();
  }, [flash]);

  // Refetch what went stale while a modal or another screen was in front.
  useEffect(() => {
    if (isFocused) {
      refetchStaleFetcherData([routineKeys.all()]);
    }
  }, [isFocused]);

  // After a write the month and the numbers refetch (every routines key), and the day sheet closes.
  useEffect(() => {
    if (markDone.status === "success" && markDone.data?.consumption.length) {
      showStockToast(
        markDone.data.consumption,
        { dueDate: marked.current, taskId: taskId ?? "" },
        data?.task.name ?? "",
      );
    }

    if (undo.status === "success" || markDone.status === "success") {
      setActionError(false);
      setSelected(null);
      void invalidateRoutines({ stock: true });
      undo.reset();
      markDone.reset();
    }
  }, [undo.status, markDone.status]);

  useEffect(() => {
    if (undo.error || markDone.error) {
      setActionError(true);
    }
  }, [undo.error, markDone.error]);

  // A selection that is not in the month shown any more goes away with it.
  const selectedDate =
    selected !== null && model?.dayDetail(selected) ? selected : null;
  const detailDate = selectedDate ?? model?.newestClosedDate ?? null;

  function change(next: string) {
    setMonth(next);
    setSelected(null);
    setActionError(false);
  }

  // The skip modal opens over this screen: the cell sheet closes first, so the push waits one tick.
  function openLater(open: () => void) {
    setTimeout(open, 0);
  }

  return {
    actionError: actionError ? t("routines.today.toastError") : undefined,
    actionPending: undo.isFetching || markDone.isFetching,
    defaultDate: model?.newestClosedDate ?? null,
    detail: selectedDate ? (model?.dayDetail(selectedDate) ?? null) : null,
    detailDefault: detailDate ? (model?.dayDetail(detailDate) ?? null) : null,
    dismissToast: () => setToast(null),
    errorKey:
      query.error && !data ? ("routines.history.error" as const) : undefined,
    isLoading: query.isFetching && !data,
    meId,
    model,
    onBack: () => {
      if (router.canGoBack()) {
        router.back();
      } else if (data) {
        router.replace(`/routines/detail/${data.routine.id}` as never);
      } else {
        router.replace("/routines" as never);
      }
    },
    onCloseDay: () => setSelected(null),
    onEdit: () => {
      if (data) {
        openModal("routines_task_form", {
          id: data.task.id,
          routineId: data.routine.id,
        });
      }
    },
    // Spec 191 FR 17: "Day's entries" of a goal day opens the entries modal on that day (7 days back).
    onGoalEntries: (date: string, step: number) => {
      if (!data) {
        return;
      }

      openLater(() =>
        openModal("routines_goal_entries", {
          dueDate: date,
          routineName: data.routine.name,
          step: String(step),
          taskId: data.task.id,
          taskName: data.task.name,
        }),
      );
    },
    // Spec 186 FR 8: a task that asks before taking out of the stock opens the ask modal instead of writing.
    onMarkDone: (date: string) => {
      if (
        data &&
        data.task.stockMode === "ASK" &&
        data.task.stockItems.length > 0
      ) {
        openModal("routines_mark_stock", {
          dueDate: date,
          routineId: data.routine.id,
          taskId: data.task.id,
        });

        return;
      }

      marked.current = date;
      markDone.mutate(date);
    },
    // Spec 185 FR 22: "Mark done with a note" (and editing the note of a done day) opens the Mark done dialog.
    onMarkNote: (date: string) => {
      if (!data) {
        return;
      }

      openLater(() =>
        openModal("routines_mark_done", {
          dueDate: date,
          routineId: data.routine.id,
          taskId: data.task.id,
        }),
      );
    },
    onNextMonth: () => model && change(model.nextMonth),
    // Spec 190 FR 16: "Open comments" of the day detail (the sheet has closed first, so the push waits one tick).
    onOpenComments: (date: string) =>
      openLater(() =>
        openModal("routines_comments", { dueDate: date, taskId }),
      ),
    onPeriod: (key: RoutineHistoryPeriod) => setPeriod(key),
    onPrevMonth: () => model && change(model.prevMonth),
    onRetry: async () => query.refetch(),
    onSelect: (date: string) => setSelected(date),
    onSkip: (date: string) => {
      if (!data) {
        return;
      }

      openLater(() =>
        openModal("routines_skip", {
          date,
          dueDate: date,
          ownerId: data.routine.owner.id,
          routineId: data.routine.id,
          taskId: data.task.id,
        }),
      );
    },
    onUndo: (date: string) => undo.mutate(date),
    period,
    selected: selectedDate,
    selectedDefault: detailDate,
    taskId: taskId ?? "",
    toast,
  };
}

export default useRoutineTaskHistoryViewModel;
