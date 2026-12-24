import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";

import { useCases } from "@application/useCases";
import {
  RoutineAssignmentMode,
  RoutineRotationUnit,
  RoutineTask,
  RoutineTurnRow,
} from "@domain/entities/routine/RoutineEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import {
  routineRotationAnchor,
  routineRotationNextTurns,
} from "@domain/services/routine/routineRotation";
import {
  mondayOf,
  ScheduledTask,
} from "@domain/services/routine/routineSchedule";
import { useMutation } from "@infrastructure/fetcher";
import { useTranslation, useTranslationLocale } from "@presentation/i18n";
import { TranslationKeys } from "@presentation/i18n/types";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import invalidateRoutines from "@screens/Routine/hooks/invalidateRoutines";
import useRoutineBalance from "@screens/Routine/hooks/useRoutineBalance";
import useRoutineMembers from "@screens/Routine/hooks/useRoutineMembers";
import useRoutineQuery from "@screens/Routine/hooks/useRoutineQuery";
import useTaskTurns from "@screens/Routine/hooks/useTaskTurns";
import { localToday } from "@screens/Routine/models/dates";
import {
  routineErrorCode,
  routineErrorKey,
} from "@screens/Routine/models/routineErrors";
import {
  formatWeekdayDay,
  routineDetailLine,
  routineSummaryLine,
  SummaryContext,
  Translate,
} from "@screens/Routine/models/routineSummary";

import {
  fromTask,
  TaskFormInput,
  TaskFormState,
  toRotationUnit,
  toTaskFrequency,
  toTaskInput,
  toTaskTime,
} from "../models/taskFormMapping";
import { toTaskLoad } from "../models/taskLoad";
import useForm from "./useForm";

export type TaskFormVM = ReturnType<typeof useTaskFormViewModel>;

export default useTaskFormViewModel;

interface RotationViewInput {
  anchorDate: string;
  context: SummaryContext;
  members: ReturnType<typeof useRoutineMembers>["members"];
  scheduled: ScheduledTask;
  state: TaskFormState;
  t: Translate;
  today: string;
}

// Spec 175 FR 16: what the rotation block shows. The ordered members, the people that can still be added, the
// "Starts with" options and the next 6 turns, recomputed on every change by the mirror of the API rule.
function rotationView(input: RotationViewInput) {
  const { anchorDate, context, members, scheduled, state, t, today } = input;
  const byId = new Map(members.map((member) => [member.userId, member]));

  function nameOf(id: string) {
    const member = byId.get(id);

    return member?.isSelf ? t("routines.task.you") : (member?.name ?? "");
  }
  const listed = state.rotationMemberIds.filter((id) => byId.has(id));
  const startIndex = state.rotationMemberIds.indexOf(state.rotationStartId);
  const unit: RoutineRotationUnit = toRotationUnit(state);
  const turns =
    startIndex >= 0 && state.rotationMemberIds.length > 0
      ? routineRotationNextTurns(
          scheduled,
          {
            anchorDate,
            anchorPosition: startIndex,
            memberIds: state.rotationMemberIds,
            unit,
          },
          today,
          ROTATION_NEXT_COUNT,
        )
      : [];

  return {
    rotationAnchorDate: anchorDate,
    rotationCandidates: members
      .filter((member) => !state.rotationMemberIds.includes(member.userId))
      .map((member) => ({
        name: nameOf(member.userId),
        userId: member.userId,
      })),
    rotationMembers: listed.map((id) => ({
      isStart: id === state.rotationStartId,
      name: nameOf(id),
      photoUrl: byId.get(id)?.photoUrl,
      userId: id,
    })),
    rotationNext: turns.map((turn) => ({
      date: turn.date,
      dateLabel: formatWeekdayDay(turn.date, context),
      isToday: turn.date === today,
      name: nameOf(turn.userId),
      photoUrl: byId.get(turn.userId)?.photoUrl,
      userId: turn.userId,
    })),
    rotationStartOptions: listed.map((id) => ({
      label: t("routines.tasks.form.rotation.startsWithValue", {
        date: formatWeekdayDay(anchorDate, context),
        name: nameOf(id),
      }),
      value: id,
    })),
    unitOptions: (scheduled.frequency.kind === "TIMES_PER_WEEK"
      ? ["WEEK"]
      : ["OCCURRENCE", "WEEK", "MONTH"]) as RoutineRotationUnit[],
  };
}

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
  // Spec 176 plan decision 10: the cached split of the current week (the same key as the Split screen).
  const balance = useRoutineBalance(
    isFamily ? routine?.owner.id : undefined,
    mondayOf(today),
  ).data;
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
    fetch: async (input: TaskFormInput) =>
      isEditing
        ? useCases.updateRoutineTaskUseCase.execute({
            ...input,
            id: editingId,
          })
        : useCases.createRoutineTaskUseCase.execute({
            ...input,
            rotation: input.rotation ?? undefined,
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
  const wasRotation = existing?.assignmentMode === "ROTATION";
  const rotation = rotationView({
    anchorDate: routineRotationAnchor(scheduled, today),
    context,
    members,
    scheduled,
    state: form.state,
    t,
    today,
  });
  // Spec 177 FR 23: a saved task marks the dates that were swapped or changed; the form state is never touched.
  const savedTurns = useTaskTurns(
    isEditing && wasRotation ? editingId : undefined,
  );
  const marks = new Map(
    (savedTurns.data?.items ?? []).map((item) => [
      item.dueDate,
      savedMark(item, t),
    ]),
  );
  rotation.rotationNext = rotation.rotationNext.map((turn) => ({
    ...turn,
    mark: marks.get(turn.date),
  }));
  const isRotation = isFamily && form.state.assignMode === "ROTATION";
  const taskLoad = toTaskLoad({
    assigneeIds: form.state.assigneeIds,
    assignMode: isRotation ? "ROTATION" : "ASSIGNEES",
    balance,
    endDate: scheduled.endDate,
    existingTaskId: editingId,
    frequency: scheduled.frequency,
    startDate: form.state.startDate,
    today,
    weight: form.state.weight,
  });
  const loadAssignee = members.find(
    (member) => member.userId === taskLoad.mine?.assigneeId,
  );
  const loadOwnerNames = form.state.assigneeIds.map(
    (id) =>
      members.find((member) => member.userId === id)?.name ??
      t("routines.balance.member"),
  );
  const onceDisabled = form.state.frequency === "once";

  function onAssignModeChange(mode: RoutineAssignmentMode) {
    form.onAssignModeChange(mode, prefillRotation());
  }

  // FR 16: the current assignees (or everyone when none) in name order.
  function prefillRotation(): string[] {
    const known = new Set(members.map((member) => member.userId));
    const assigned = form.state.assigneeIds.filter((id) => known.has(id));
    const ids = assigned.length > 0 ? assigned : [...known];

    function nameOf(id: string) {
      return members.find((member) => member.userId === id)?.name ?? "";
    }

    return ids.sort((a, b) => nameOf(a).localeCompare(nameOf(b)));
  }

  function onSave() {
    form.setTriedSave(true);

    if (!form.isValid) {
      return;
    }

    save.mutate(toTaskInput(form.state, isFamily, wasRotation));
  }

  return {
    ...form,
    confirmDelete,
    detailLine: routineDetailLine(scheduled, today, context),
    formError,
    isEditing,
    isFamily,
    isLoading: isEditing && !existing && !loaded,
    isRotation,
    isSaving: save.isFetching,
    markCount: existing?.markCount ?? 0,
    members,
    nameTaken,
    onArchive: () => {
      if (editingId) {
        archive.mutate(editingId);
      }
    },
    onAssignModeChange,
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
    ...rotation,
    rotationDisabledReason: onceDisabled ? ("ONCE" as const) : null,
    rotationError:
      isRotation &&
      form.errors.rotation &&
      (form.triedSave || form.rotationRemoved),
    routine,
    showWeight: isFamily,
    summaryLine: routineSummaryLine(
      {
        frequency: scheduled.frequency,
        startDate: form.state.startDate,
        time: toTaskTime(form.state),
      },
      context,
    ),
    taskLoad: {
      ...taskLoad,
      mineIsSelf: loadAssignee?.isSelf ?? false,
      mineName: loadAssignee?.name ?? "",
      ownerNames: loadOwnerNames,
    },
    today,
    weight: form.state.weight,
  };
}

const ROTATION_NEXT_COUNT = 6;

// Spec 177 FR 23: "swapped", "changed" or "Request sent" on a date of a saved task.
function savedMark(
  item: RoutineTurnRow,
  t: (key: TranslationKeys) => string,
): string | undefined {
  if (item.override) {
    return t(
      item.override.source === "DIRECT"
        ? "routines.swap.mark.changed"
        : "routines.swap.mark.swapped",
    );
  }

  return item.request?.status === "OPEN"
    ? t("routines.swap.row.sent")
    : undefined;
}
