import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";

import { useCases } from "@application/useCases";
import { RoutineTask } from "@domain/entities/routine/RoutineEntities";
import { useMutation } from "@infrastructure/fetcher";
import { useTranslation, useTranslationLocale } from "@presentation/i18n";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import invalidateRoutines from "@screens/Routine/hooks/invalidateRoutines";
import { setRoutineFlash } from "@screens/Routine/hooks/routineFlash";
import useRoutineQuery from "@screens/Routine/hooks/useRoutineQuery";
import { localToday } from "@screens/Routine/models/dates";
import { routineErrorKey } from "@screens/Routine/models/routineErrors";

import {
  askCards,
  AskEdit,
  AskEdits,
  toConsumptionBody,
} from "../models/markStockModel";

export type MarkStockVM = ReturnType<typeof useMarkStockViewModel>;

export default useMarkStockViewModel;

// Spec 186 FR 8-9 (decision 9): "Mark done" of a task that asks before taking out of the stock (`routines_mark_stock`, params
// `routineId`, `taskId` and `dueDate`): a card per linked item with its quantity and a switch that leaves it in the stock this
// time. Nothing is written before the confirm; the answer goes to the screen below as a toast with an Undo.
function useMarkStockViewModel() {
  const params = useLocalSearchParams<{
    dueDate?: string;
    routineId?: string;
    taskId?: string;
  }>();
  const { t } = useTranslation();
  const { getLocale } = useTranslationLocale();
  const languageTag = getLocale().languageTag;
  const { closeModal } = useModalNavigation();
  const detail = useRoutineQuery(params.routineId).data;
  const task: RoutineTask | undefined = detail?.tasks.find(
    (item) => item.id === params.taskId,
  );
  const dueDate = params.dueDate ?? localToday();
  const [edits, setEdits] = useState<AskEdits>({});
  const [triedConfirm, setTriedConfirm] = useState(false);
  const links = task?.stockItems ?? [];
  const body = toConsumptionBody(links, edits);
  const mark = useMutation({
    cacheKey: [useCases.setRoutineMarkUseCase.uniqueName],
    fetch: async (consumption: typeof body.input) =>
      useCases.setRoutineMarkUseCase.execute({
        dueDate,
        input: { consumption, status: "DONE" },
        taskId: params.taskId as string,
      }),
  });

  useEffect(() => {
    if (mark.status !== "success" || !task) {
      return;
    }

    void invalidateRoutines({ stock: true });
    // The screen below shows what was taken out, with an Undo that deletes this mark (it reads the flash).
    setRoutineFlash({
      consumption: mark.data?.consumption ?? [],
      message: "routines.markStock.toast",
      name: task.name,
      undo: { dueDate, taskId: task.id },
    });
    closeModal();
  }, [mark.status]);

  function patch(itemId: string, change: AskEdit) {
    setEdits((current) => ({
      ...current,
      [itemId]: { ...current[itemId], ...change },
    }));
  }

  function errorKey() {
    if (triedConfirm && body.invalid) {
      return "routines.errors.STOCK_QUANTITY_INVALID" as const;
    }

    return mark.error ? routineErrorKey(mark.error) : undefined;
  }

  return {
    cards: askCards(links, edits, languageTag),
    errorKey: errorKey(),
    isLoading: !task,
    isSaving: mark.isFetching,
    onCancel: closeModal,
    onQuantityChange: (itemId: string, text: string) => patch(itemId, { text }),
    onSubmit: () => {
      setTriedConfirm(true);

      if (!task || body.invalid) {
        return;
      }

      mark.mutate(body.input);
    },
    onToggleSkip: (itemId: string) =>
      patch(itemId, { skipped: edits[itemId]?.skipped !== true }),
    title: task ? t("routines.stock.ask.title", { name: task.name }) : "",
  };
}
