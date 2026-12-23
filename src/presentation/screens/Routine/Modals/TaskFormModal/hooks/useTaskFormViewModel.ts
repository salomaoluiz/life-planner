import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";

import { useCases } from "@application/useCases";
import { RoutineTask } from "@domain/entities/routine/RoutineEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import { useMutation } from "@infrastructure/fetcher";
import { useTranslation, useTranslationLocale } from "@presentation/i18n";
import { TranslationKeys } from "@presentation/i18n/types";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import invalidateRoutines from "@screens/Routine/hooks/invalidateRoutines";
import useRoutineMembers from "@screens/Routine/hooks/useRoutineMembers";
import useRoutineQuery from "@screens/Routine/hooks/useRoutineQuery";
import { localToday } from "@screens/Routine/models/dates";
import {
  routineErrorCode,
  routineErrorKey,
} from "@screens/Routine/models/routineErrors";
import {
  routineDetailLine,
  routineSummaryLine,
} from "@screens/Routine/models/routineSummary";

import {
  fromTask,
  toTaskFrequency,
  toTaskInput,
  toTaskTime,
} from "../models/taskFormMapping";
import useForm from "./useForm";

export type TaskFormVM = ReturnType<typeof useTaskFormViewModel>;

export default useTaskFormViewModel;

// Spec 173 FR 27: create or edit a task (two columns on web and tablet, one on the phone). The edit adds Archive task
// and Delete task.
function useTaskFormViewModel() {
  const params = useLocalSearchParams<{ id?: string; routineId?: string }>();
  const { closeModal } = useModalNavigation();
  const { t } = useTranslation();
  const { getLocale } = useTranslationLocale();
  const languageTag = getLocale().languageTag;
  const today = localToday();
  const editingId = params.id;
  const isEditing = !!editingId;
  const detail = useRoutineQuery(params.routineId).data;
  const routine = detail?.item;
  const isFamily = routine?.owner.type === OwnerType.FAMILY;
  const { members } = useRoutineMembers(routine?.owner.type, routine?.owner.id);
  const form = useForm(today);
  const [loaded, setLoaded] = useState(false);
  const [rangeOpen, setRangeOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const existing: RoutineTask | undefined = detail?.tasks.find(
    (task) => task.id === editingId,
  );

  const save = useMutation({
    cacheKey: [
      isEditing
        ? useCases.updateRoutineTaskUseCase.uniqueName
        : useCases.createRoutineTaskUseCase.uniqueName,
    ],
    fetch: async (input: ReturnType<typeof toTaskInput>) =>
      isEditing
        ? useCases.updateRoutineTaskUseCase.execute({
            ...input,
            id: editingId,
          })
        : useCases.createRoutineTaskUseCase.execute({
            ...input,
            routineId: params.routineId as string,
          }),
  });
  const archive = useMutation({
    cacheKey: [useCases.archiveRoutineTaskUseCase.uniqueName],
    fetch: async (taskId: string) =>
      useCases.archiveRoutineTaskUseCase.execute(taskId),
  });
  const remove = useMutation({
    cacheKey: [useCases.deleteRoutineTaskUseCase.uniqueName],
    fetch: async (taskId: string) =>
      useCases.deleteRoutineTaskUseCase.execute(taskId),
  });

  // Editing: the form starts from the stored task, once.
  useEffect(() => {
    if (!existing || loaded) {
      return;
    }

    setLoaded(true);
    form.load(fromTask(existing, today));
  }, [existing, loaded]);

  useEffect(() => {
    if (
      save.status === "success" ||
      archive.status === "success" ||
      remove.status === "success"
    ) {
      void invalidateRoutines();
      closeModal();
    }
  }, [save.status, archive.status, remove.status]);

  const error = save.error ?? archive.error ?? remove.error;
  const nameTaken =
    !!save.error && routineErrorCode(save.error) === "TASK_NAME_TAKEN";
  const formError: TranslationKeys | undefined =
    error && !nameTaken ? routineErrorKey(error) : undefined;
  const scheduled = {
    endDate:
      form.state.frequency === "once" || form.state.endDate === ""
        ? null
        : form.state.endDate,
    frequency: toTaskFrequency(form.state),
    startDate: form.state.startDate,
  };
  const context = { languageTag, t };

  function onSave() {
    form.setTriedSave(true);

    if (!form.isValid) {
      return;
    }

    save.mutate(toTaskInput(form.state, isFamily));
  }

  return {
    ...form,
    confirmDelete,
    detailLine: routineDetailLine(scheduled, today, context),
    formError,
    isEditing,
    isFamily,
    isLoading: isEditing && !existing && !loaded,
    isSaving: save.isFetching,
    markCount: existing?.markCount ?? 0,
    members,
    nameTaken,
    onArchive: () => {
      if (editingId) {
        archive.mutate(editingId);
      }
    },
    onClose: closeModal,
    onDeleteCancel: () => setConfirmDelete(false),
    onDeleteConfirm: () => {
      if (editingId) {
        remove.mutate(editingId);
      }
    },
    onDeleteRequest: () => setConfirmDelete(true),
    onRangeToggle: () => setRangeOpen((value) => !value),
    onSave,
    rangeOpen,
    routine,
    summaryLine: routineSummaryLine(
      {
        frequency: scheduled.frequency,
        startDate: form.state.startDate,
        time: toTaskTime(form.state),
      },
      context,
    ),
    today,
  };
}
