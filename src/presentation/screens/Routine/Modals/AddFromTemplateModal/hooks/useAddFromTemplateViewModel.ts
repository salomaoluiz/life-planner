import { useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useState } from "react";

import { useCases } from "@application/useCases";
import { ROUTINE_TEMPLATE_TASKS_MAX } from "@domain/entities/routine/RoutineTemplateEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import { useMutation } from "@infrastructure/fetcher";
import { useLocaleTag, useTranslation } from "@presentation/i18n";
import pluralKey from "@presentation/i18n/pluralKey";
import { TranslationKeys } from "@presentation/i18n/types";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import invalidateRoutines from "@screens/Routine/hooks/invalidateRoutines";
import { setRoutineFlash } from "@screens/Routine/hooks/routineFlash";
import useRoutineQuery from "@screens/Routine/hooks/useRoutineQuery";
import useRoutineRooms from "@screens/Routine/hooks/useRoutineRooms";
import useRoutineTemplate from "@screens/Routine/hooks/useRoutineTemplate";
import useRoutineTemplates from "@screens/Routine/hooks/useRoutineTemplates";
import { localToday } from "@screens/Routine/models/dates";
import { routineErrorKey } from "@screens/Routine/models/routineErrors";
import { templateTaskLines } from "@screens/Routine/models/templateLines";
import {
  missingRooms,
  nameKey,
  reviewPayload,
  reviewTasks,
} from "@screens/Routine/models/templateReview";

import { buildAddList, splitTasks } from "../models/AddTemplateUIModel";

export type AddFromTemplateVM = ReturnType<typeof useAddFromTemplateViewModel>;

export default useAddFromTemplateViewModel;

const WEIGHT_KEYS = ["1", "2", "3", "4", "5"] as const;

// Spec 184 FR 15-16: the tasks of a template added to a routine. The tasks whose name the routine already has are listed apart
// and never sent; the server skips them as well.
function useAddFromTemplateViewModel() {
  const { routineId } = useLocalSearchParams<{ routineId: string }>();
  const { t } = useTranslation();
  const languageTag = useLocaleTag();
  const { closeModal } = useModalNavigation();
  const routine = useRoutineQuery(routineId).data;
  const templates = useRoutineTemplates();
  const data = templates.data;
  const today = localToday();
  const [picked, setPicked] = useState<string>();
  const [off, setOff] = useState<Record<number, boolean>>({});
  const list = useMemo(() => (data ? buildAddList(data, t) : []), [data, t]);
  const selectedId = picked ?? list[0]?.id;
  const selected = list.find((item) => item.id === selectedId);
  const userTemplate = useRoutineTemplate(
    selected && !selected.isPreset ? selected.id : undefined,
  );
  const tasks = useMemo(() => {
    if (!selected) {
      return [];
    }

    if (selected.isPreset) {
      return (
        data?.presets.find((preset) => preset.key === selected.id)?.tasks ?? []
      );
    }

    return userTemplate.data?.template.tasks ?? [];
  }, [selected, data, userTemplate.data]);
  const activeTasks = routine?.tasks ?? [];
  const split = useMemo(
    () =>
      splitTasks(
        tasks,
        activeTasks.map((task) => task.name),
      ),
    [tasks, activeTasks],
  );
  const family = routine?.item.owner.type === OwnerType.FAMILY;
  const ctx = useMemo(() => ({ languageTag, t }), [languageTag, t]);
  const lines = useMemo(
    () => templateTaskLines(tasks, ctx, today),
    [tasks, ctx, today],
  );

  const add = useMutation({
    cacheKey: [useCases.addTemplateTasksUseCase.uniqueName],
    fetch: async (payload: {
      routineId: string;
      tasks: ReturnType<typeof reviewPayload>;
    }) => useCases.addTemplateTasksUseCase.execute(payload),
  });

  useEffect(() => {
    if (add.status === "success" && add.data) {
      const { created, roomsCreated, skipped } = add.data;

      void invalidateRoutines();
      setRoutineFlash({
        count: created,
        message:
          skipped.length > 0
            ? "routines.addTemplate.doneSkipped"
            : "routines.addTemplate.done",
        rooms: roomsCreated,
        skipped: skipped.length,
      });
      closeModal();
    }
  }, [add.status]);

  // Spec 185 FR 25: the rooms of the routine's owner are read only when an addable task has a room.
  const ownerRooms = useRoutineRooms({
    enabled: split.addable.some((row) => row.task.room !== null),
    ownerId: routine?.item.owner.id,
    ownerType: routine?.item.owner.type,
  }).data?.items;
  const toCreate = ownerRooms
    ? missingRooms(
        split.addable.map((row) => ({
          adjusted: null,
          id: row.index,
          on: !off[row.index],
          task: row.task,
        })),
        ownerRooms,
      )
    : [];
  const rows = split.addable.map((row) => ({
    checked: !off[row.index],
    index: row.index,
    name: row.task.name,
    room: row.task.room
      ? {
          dot:
            ownerRooms?.find(
              (room) =>
                nameKey(room.name) === nameKey(row.task.room?.name ?? ""),
            )?.color ?? null,
          name: row.task.room.name,
        }
      : undefined,
    summary: lines[row.index]?.summary ?? "",
    weightLabel: family
      ? t(
          `routines.tasks.form.weight.${WEIGHT_KEYS[row.task.weight - 1] ?? "2"}` as TranslationKeys,
        )
      : undefined,
  }));
  const ticked = rows.filter((row) => row.checked);
  const total = activeTasks.length + ticked.length;

  function onConfirm() {
    if (!routine || ticked.length === 0) {
      return;
    }

    const chosen = reviewTasks(tasks).map((row) => ({
      ...row,
      on: split.addable.some((item) => item.index === row.id) && !off[row.id],
    }));

    add.mutate({
      routineId: routine.item.id,
      tasks: reviewPayload(chosen, routine.item.owner.type),
    });
  }

  return {
    canAdd:
      ticked.length > 0 &&
      !add.isFetching &&
      total <= ROUTINE_TEMPLATE_TASKS_MAX,
    confirmLabel: t(pluralKey("routines.addTemplate.confirm", ticked.length), {
      count: ticked.length,
    }),
    createsRooms:
      toCreate.length > 0
        ? t("routines.review.createsRooms", { names: toCreate.join(", ") })
        : null,
    errorKey: add.error ? routineErrorKey(add.error) : undefined,
    existing: split.existing.map((task) => task.name),
    footer: t(pluralKey("routines.addTemplate.footer", ticked.length), {
      count: ticked.length,
      total,
    }),
    isAdding: add.isFetching,
    isLoading: !data || !routine,
    isTemplateLoading:
      !!selected && !selected.isPreset && userTemplate.isFetching,
    list: list.map((item) => ({ ...item, selected: item.id === selectedId })),
    onCancel: closeModal,
    onConfirm,
    onPick: (id: string) => {
      setPicked(id);
      setOff({});
    },
    onToggle: (index: number) =>
      setOff((current) => ({ ...current, [index]: !current[index] })),
    rows,
    subtitle: routine
      ? t(pluralKey("routines.addTemplate.subtitle", activeTasks.length), {
          count: activeTasks.length,
          name: routine.item.name,
          owner:
            routine.item.owner.type === OwnerType.USER
              ? t("routines.form.personal")
              : routine.item.owner.name,
        })
      : "",
  };
}
