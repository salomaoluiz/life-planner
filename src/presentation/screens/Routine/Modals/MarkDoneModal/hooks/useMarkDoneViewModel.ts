import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";

import { useCases } from "@application/useCases";
import {
  ROUTINE_MARK_NOTE_MAX,
  RoutineTask,
} from "@domain/entities/routine/RoutineEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import { useMutation } from "@infrastructure/fetcher";
import { useTranslation, useTranslationLocale } from "@presentation/i18n";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import invalidateRoutines from "@screens/Routine/hooks/invalidateRoutines";
import { setRoutineFlash } from "@screens/Routine/hooks/routineFlash";
import useRoutineMembers from "@screens/Routine/hooks/useRoutineMembers";
import useRoutineQuery from "@screens/Routine/hooks/useRoutineQuery";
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
  const dueDate = params.dueDate ?? today;
  const editableDoneOn = canEditDoneOn(task);
  const me = members.find((member) => member.isSelf);
  const mark = useMutation({
    cacheKey: [useCases.setRoutineMarkUseCase.uniqueName],
    fetch: async (input: ReturnType<typeof toMarkInput>) =>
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
    // The screen below shows "<task> marked as done" with an Undo that deletes this mark (it reads the flash).
    setRoutineFlash({
      message: "routines.markDone.toastDone",
      name: task.name,
      undo: { dueDate, taskId: task.id },
    });
    closeModal();
  }, [mark.status]);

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
    errorKey: mark.error ? routineErrorKey(mark.error) : undefined,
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
    onSubmit: () => {
      if (!task || doneOnInvalid || noteInvalid) {
        return;
      }

      mark.mutate(
        toMarkInput({
          doneById: isFamily ? (doneById ?? me?.userId) : undefined,
          doneOn,
          editableDoneOn,
          note,
        }),
      );
    },
    taskName: task?.name ?? "",
    title: task ? t("routines.markDone.title", { name: task.name }) : "",
    today,
  };
}
