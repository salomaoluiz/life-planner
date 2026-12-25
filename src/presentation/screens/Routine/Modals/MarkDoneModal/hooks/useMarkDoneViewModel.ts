import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";

import { useCases } from "@application/useCases";
import {
  ROUTINE_MARK_NOTE_MAX,
  RoutineTask,
  SetMarkInput,
} from "@domain/entities/routine/RoutineEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import { useMutation } from "@infrastructure/fetcher";
import { useTranslation, useTranslationLocale } from "@presentation/i18n";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import invalidateRoutines from "@screens/Routine/hooks/invalidateRoutines";
import { setRoutineFlash } from "@screens/Routine/hooks/routineFlash";
import useRoutineMembers from "@screens/Routine/hooks/useRoutineMembers";
import useRoutineQuery from "@screens/Routine/hooks/useRoutineQuery";
import {
  askCards,
  AskEdit,
  AskEdits,
  toConsumptionBody,
} from "@screens/Routine/Modals/MarkStockModal/models/markStockModel";
import { localToday } from "@screens/Routine/models/dates";
import { formatFullDay } from "@screens/Routine/models/fullDay";
import { routineErrorKey } from "@screens/Routine/models/routineErrors";

import {
  canEditDoneOn,
  doneOnRange,
  isDoneOnValid,
  isNoteValid,
  nextTime,
  toMarkInput,
} from "../models/markDoneModel";

export type MarkDoneVM = ReturnType<typeof useMarkDoneViewModel>;

export default useMarkDoneViewModel;

// Spec 185 FR 11-13, 22: "Mark done" with the day it was done (a task that counts from the last time done), who did it (family
// routines), a note, and the preview of the next time. Params: `routineId`, `taskId` and `dueDate` (the open date).
function useMarkDoneViewModel() {
  const params = useLocalSearchParams<{
    dueDate?: string;
    routineId?: string;
    taskId?: string;
  }>();
  const { t } = useTranslation();
  const { getLocale } = useTranslationLocale();
  const languageTag = getLocale().languageTag;
  const { closeModal } = useModalNavigation();
  const today = localToday();
  const detail = useRoutineQuery(params.routineId).data;
  const task: RoutineTask | undefined = detail?.tasks.find(
    (item) => item.id === params.taskId,
  );
  const isFamily = detail?.item.owner.type === OwnerType.FAMILY;
  const { members } = useRoutineMembers(
    detail?.item.owner.type,
    detail?.item.owner.id,
  );
  const [doneOn, setDoneOn] = useState(today);
  const [doneById, setDoneById] = useState<string>();
  const [note, setNote] = useState("");
  // Spec 186 FR 8: a task that asks before taking out of the stock shows its cards here too (Maintenance "Mark done").
  const [edits, setEdits] = useState<AskEdits>({});
  const [tried, setTried] = useState(false);
  const links = task?.stockItems ?? [];
  const asks = task?.stockMode === "ASK" && links.length > 0;
  const body = toConsumptionBody(links, edits);
  const dueDate = params.dueDate ?? today;
  const editableDoneOn = canEditDoneOn(task);
  const me = members.find((member) => member.isSelf);
  const mark = useMutation({
    cacheKey: [useCases.setRoutineMarkUseCase.uniqueName],
    fetch: async (input: SetMarkInput) =>
      useCases.setRoutineMarkUseCase.execute({
        dueDate,
        input,
        taskId: params.taskId as string,
      }),
  });

  useEffect(() => {
    if (mark.status !== "success" || !task) {
      return;
    }

    void invalidateRoutines({ stock: true });

    const consumption = mark.data?.consumption ?? [];

    // The screen below shows "<task> marked as done" with an Undo that deletes this mark (it reads the flash); a mark that took
    // something out of the stock says what instead (spec 186 FR 18).
    setRoutineFlash(
      consumption.length > 0
        ? {
            consumption,
            message: "routines.markStock.toast",
            name: task.name,
            undo: { dueDate, taskId: task.id },
          }
        : {
            message: "routines.markDone.toastDone",
            name: task.name,
            undo: { dueDate, taskId: task.id },
          },
    );
    closeModal();
  }, [mark.status]);

  function patchEdit(itemId: string, change: AskEdit) {
    setEdits((current) => ({
      ...current,
      [itemId]: { ...current[itemId], ...change },
    }));
  }

  const range = doneOnRange(today);
  const next = task ? nextTime(task, doneOn, dueDate) : null;
  const doneOnInvalid = editableDoneOn && !isDoneOnValid(doneOn, today);
  const noteInvalid = !isNoteValid(note);

  function nextLine(): string {
    if (!task || next === null) {
      return "";
    }

    if (!editableDoneOn) {
      return t("routines.markDone.nextCalendar", {
        date: formatFullDay(next, languageTag),
      });
    }

    return t("routines.markDone.next", {
      date: formatFullDay(next, languageTag),
      from:
        doneOn === today
          ? t("routines.markDone.nextToday")
          : formatFullDay(doneOn, languageTag),
    });
  }

  function errorKey() {
    if (asks && tried && body.invalid) {
      return "routines.errors.STOCK_QUANTITY_INVALID" as const;
    }

    return mark.error ? routineErrorKey(mark.error) : undefined;
  }

  return {
    doneBy: {
      options: members.map((member) => ({
        label: member.isSelf ? t("routines.today.you") : member.name,
        value: member.userId,
      })),
      value: doneById ?? me?.userId ?? "",
    },
    doneOn,
    doneOnInvalid,
    doneOnRange: range,
    editableDoneOn,
    errorKey: errorKey(),
    isFamily,
    isLoading: !task,
    isSaving: mark.isFetching,
    next: nextLine(),
    note,
    noteCount: `${note.length}/${ROUTINE_MARK_NOTE_MAX}`,
    noteInvalid,
    onCancel: closeModal,
    onDoneByChange: setDoneById,
    onDoneOnChange: setDoneOn,
    onNoteChange: setNote,
    onQuantityChange: (itemId: string, text: string) =>
      patchEdit(itemId, { text }),
    onSubmit: () => {
      setTried(true);

      if (!task || doneOnInvalid || noteInvalid || (asks && body.invalid)) {
        return;
      }

      mark.mutate({
        ...toMarkInput({
          doneById: isFamily ? (doneById ?? me?.userId) : undefined,
          doneOn,
          editableDoneOn,
          note,
        }),
        ...(asks ? { consumption: body.input } : {}),
      });
    },
    onToggleSkip: (itemId: string) =>
      patchEdit(itemId, { skipped: edits[itemId]?.skipped !== true }),
    stockCards: asks ? askCards(links, edits, languageTag) : [],
    taskName: task?.name ?? "",
    title: task ? t("routines.markDone.title", { name: task.name }) : "",
    today,
  };
}
