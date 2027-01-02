import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useState } from "react";

import { useCases } from "@application/useCases";
import { RoutineStockLinkCleared } from "@domain/entities/routine/RoutineStockEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import { NO_ROOM_KEY } from "@domain/services/routine/groupRoutineDay";
import { NO_ROOM_COLOR } from "@domain/services/routine/roomTint";
import { useMutation } from "@infrastructure/fetcher";
import useOwners from "@presentation/hooks/useOwners";
import { useTranslation, useTranslationLocale } from "@presentation/i18n";
import { TranslationKeys } from "@presentation/i18n/types";
import { activeOwners } from "@screens/Financial/models/ownerOptions";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import invalidateRoutines from "@screens/Routine/hooks/invalidateRoutines";
import {
  movedFlash,
  setRoutineFlash,
  useRoutineFlash,
} from "@screens/Routine/hooks/routineFlash";
import useRoutineMembers from "@screens/Routine/hooks/useRoutineMembers";
import useRoutineOverdue from "@screens/Routine/hooks/useRoutineOverdue";
import useRoutineQuery from "@screens/Routine/hooks/useRoutineQuery";
import useRoutineRooms from "@screens/Routine/hooks/useRoutineRooms";
import { localToday } from "@screens/Routine/models/dates";
import { routineErrorKey } from "@screens/Routine/models/routineErrors";
import { stockClearedUI } from "@screens/Routine/models/stockClearedLines";

import TaskRowUIModel from "../models/TaskRowUIModel";

export type DetailTab = "expenses" | "tasks";

export type RoutineDetailVM = ReturnType<typeof useRoutineDetailViewModel>;

type Confirm = "delete" | "move";

const ALL_ROOMS = "ALL";

export default useRoutineDetailViewModel;

// Spec 173 FR 16-19, 23: the routine, its tasks and its menu (archive, reactivate, move to a family, delete).
function useRoutineDetailViewModel() {
  const {
    id,
    month: monthParam,
    tab: tabParam,
  } = useLocalSearchParams<{ id: string; month?: string; tab?: string }>();
  const { openModal } = useModalNavigation();
  const { t } = useTranslation();
  const { getLocale } = useTranslationLocale();
  const languageTag = getLocale().languageTag;
  const query = useRoutineQuery(id);
  const detail = query.data;
  const routine = detail?.item;
  const owners = useOwners().data;
  const { members } = useRoutineMembers(routine?.owner.type, routine?.owner.id);
  const [menuOpen, setMenuOpen] = useState(false);
  // Spec 187 trap 16: the tab and the month of the finance chip link are read once into local state (never written back with `setParams`).
  const [tab, setTab] = useState<DetailTab>(
    tabParam === "expenses" ? "expenses" : "tasks",
  );
  const [initialMonth] = useState(monthParam);
  const [confirm, setConfirm] = useState<Confirm>();
  const [archivedOpen, setArchivedOpen] = useState(false);
  const [actionError, setActionError] = useState<TranslationKeys>();
  // Spec 185 FR 6: the room filter of the task list is local state (never a route param).
  const [roomFilter, setRoomFilter] = useState(ALL_ROOMS);
  const [stockCleared, setStockCleared] = useState<RoutineStockLinkCleared[]>(
    [],
  );
  // Spec 184 decision 11: "Routine created with N tasks" / "N tasks added", handed over by the modal that just closed.
  const { dismiss: dismissFlash, flash } = useRoutineFlash();

  const archive = useMutation({
    cacheKey: [useCases.archiveRoutineUseCase.uniqueName],
    fetch: async (routineId: string) =>
      useCases.archiveRoutineUseCase.execute(routineId),
  });
  const reactivate = useMutation({
    cacheKey: [useCases.reactivateRoutineUseCase.uniqueName],
    fetch: async (routineId: string) =>
      useCases.reactivateRoutineUseCase.execute(routineId),
  });
  const remove = useMutation({
    cacheKey: [useCases.deleteRoutineUseCase.uniqueName],
    fetch: async (routineId: string) =>
      useCases.deleteRoutineUseCase.execute(routineId),
  });
  const move = useMutation({
    cacheKey: [useCases.moveRoutineToFamilyUseCase.uniqueName],
    fetch: async (params: { familyId: string; id: string; locale?: string }) =>
      useCases.moveRoutineToFamilyUseCase.execute(params),
  });
  const reactivateTask = useMutation({
    cacheKey: [useCases.reactivateRoutineTaskUseCase.uniqueName],
    fetch: async (taskId: string) =>
      useCases.reactivateRoutineTaskUseCase.execute(taskId),
  });

  useEffect(() => {
    if (
      archive.status === "success" ||
      reactivate.status === "success" ||
      move.status === "success" ||
      reactivateTask.status === "success"
    ) {
      setConfirm(undefined);
      setActionError(undefined);
      void invalidateRoutines({ finance: true, stock: true });
    }
  }, [archive.status, reactivate.status, move.status, reactivateTask.status]);

  useEffect(() => {
    // Spec 185 FR 24, spec 186 FR 24: tasks whose room did not fit the family (50 rooms) lost it and the stock links with
    // no namesake in the family were dropped.
    const flashMoved =
      move.status === "success" && move.data ? movedFlash(move.data) : null;

    if (flashMoved) {
      setRoutineFlash(flashMoved);
    }
  }, [move.status]);

  // Spec 186 FR 24: the panel with the dropped stock links stays until the screen closes (the toast does not).
  useEffect(() => {
    if (flash?.stockCleared) {
      setStockCleared(flash.stockCleared);
    }
  }, [flash]);

  useEffect(() => {
    if (remove.status === "success") {
      void invalidateRoutines({ finance: true, stock: true });
      router.replace("/routines" as never);
    }
  }, [remove.status]);

  useEffect(() => {
    const error =
      archive.error ??
      reactivate.error ??
      remove.error ??
      move.error ??
      reactivateTask.error;

    if (error) {
      setConfirm(undefined);
      setActionError(routineErrorKey(error));
    }
  }, [
    archive.error,
    reactivate.error,
    remove.error,
    move.error,
    reactivateTask.error,
  ]);

  const isFamily = routine?.owner.type === OwnerType.FAMILY;
  // Spec 179 decision 5: the turn alerts come from the overdue read, only for a family routine (no change to the detail).
  const overdue = useRoutineOverdue({
    enabled: isFamily,
    ownerId: routine?.owner.id,
  }).data;
  const isArchived = !!routine?.archivedAt;
  const readOnly = !!routine?.readOnly;
  const writable = !!routine && !isArchived && !readOnly;
  const families = useMemo(
    () =>
      activeOwners(owners ?? []).filter(
        (owner) => owner.type === OwnerType.FAMILY,
      ),
    [owners],
  );
  const memberMap = useMemo(
    () =>
      new Map(
        members.map((member) => [
          member.userId,
          { name: member.name, photoUrl: member.photoUrl },
        ]),
      ),
    [members],
  );
  const meId = members.find((member) => member.isSelf)?.userId ?? "";
  const today = localToday();
  // The rooms are read only when a task has one (a routine with no room adds no request).
  const hasRoomTask = (detail?.tasks ?? []).some(
    (task) => task.roomId !== null,
  );
  const rooms = useRoutineRooms({
    enabled: hasRoomTask,
    ownerId: routine?.owner.id,
    ownerType: routine?.owner.type,
  }).data?.items;
  function roomOf(roomId: null | string) {
    return rooms?.find((room) => room.id === roomId);
  }
  const allTasks = (detail?.tasks ?? []).map(
    (task) =>
      new TaskRowUIModel(task, {
        isFamily,
        languageTag,
        meId,
        members: memberMap,
        t,
        today,
      }),
  );
  // Chips only when some task has a room: "All rooms", the rooms in use (by position) and "No room" when a task has none.
  const usedRoomIds = new Set(allTasks.map((model) => model.roomId));
  const roomChips = hasRoomTask
    ? [
        {
          dot: null,
          id: ALL_ROOMS,
          label: t("routines.detail.roomAll"),
        },
        ...(rooms ?? [])
          .filter((room) => usedRoomIds.has(room.id))
          .map((room) => ({
            dot: room.color,
            id: room.id,
            label: room.name,
          })),
        ...(usedRoomIds.has(null)
          ? [
              {
                dot: NO_ROOM_COLOR,
                id: NO_ROOM_KEY,
                label: t("routines.detail.roomNone"),
              },
            ]
          : []),
      ]
    : [];
  const activeRoomFilter = roomChips.some((chip) => chip.id === roomFilter)
    ? roomFilter
    : ALL_ROOMS;
  const tasks = allTasks.filter((model) => {
    if (activeRoomFilter === ALL_ROOMS) {
      return true;
    }

    return activeRoomFilter === NO_ROOM_KEY
      ? model.roomId === null
      : model.roomId === activeRoomFilter;
  });
  const alertLines = Object.fromEntries(
    (overdue?.alerts ?? [])
      .filter((alert) => alert.routineId === routine?.id)
      .map((alert) => [
        alert.taskId,
        t("routines.alert.line", {
          count: alert.count,
          name:
            alert.userId === meId
              ? t("routines.today.you")
              : (memberMap.get(alert.userId)?.name ??
                t("routines.formerMember")),
        }),
      ]),
  );
  const rotationCount = (detail?.tasks ?? []).filter(
    (task) => task.assignmentMode === "ROTATION",
  ).length;
  const taskTotal =
    (detail?.tasks.length ?? 0) + (detail?.archivedTasks.length ?? 0);
  const isMutating =
    archive.isFetching ||
    reactivate.isFetching ||
    remove.isFetching ||
    move.isFetching;

  function onMoveRequest() {
    if (families.length === 1) {
      setConfirm("move");
    } else if (routine) {
      openModal("routines_move_family", { id: routine.id });
    }
  }

  return {
    actionError,
    alertLines,
    archivedOpen,
    archivedTasks: detail?.archivedTasks ?? [],
    canMove: writable && !isFamily && families.length > 0,
    // Spec 184 decision 16: any routine that is not archived can be saved as a template (a read-only one writes nothing to the routine).
    canSaveTemplate: !!routine && !isArchived,
    // Spec 190 FR 23: the comments of the routine, for the delete confirmation.
    commentTotal: detail?.commentCount ?? 0,
    confirm,
    errorKey:
      query.error && !query.data
        ? ("routines.detail.error" as const)
        : undefined,
    // The "marked as done" flash of the Mark done dialog belongs to the screens with the occurrences.
    flash:
      flash?.message === "routines.markDone.toastDone" ||
      flash?.message === "routines.markStock.toast"
        ? null
        : flash,
    initialMonth,
    isArchived,
    isFamily,
    isLoading: query.isFetching && !query.data,
    isMutating,
    // Spec 187 FR 20: the finance rows linked to the routine, for the delete confirmation.
    linkedExpenseCount: detail?.linkedExpenseCount ?? 0,
    markTotal: detail?.markCount ?? 0,
    menuOpen,
    moveFamilyName: families[0]?.name ?? "",
    // Spec 186 FR 24: the note "stock items are matched by name" shows only when a task takes items out of the stock.
    moveHasStockLinks:
      detail?.tasks.some((task) => task.stockItems.length > 0) ?? false,
    // Spec 180: the bell of the header shows whether this routine is muted for the viewer.
    muted: detail?.muted === true,
    onAddFromTemplate: () => {
      if (routine) {
        openModal("routines_add_template", { routineId: routine.id });
      }
    },
    onArchive: () => {
      setConfirm(undefined);
      if (routine) {
        archive.mutate(routine.id);
      }
    },
    onArchivedToggle: () => setArchivedOpen((value) => !value),
    onBack: () => router.replace("/routines" as never),
    onConfirmCancel: () => setConfirm(undefined),
    onDeleteConfirm: () => {
      if (routine) {
        remove.mutate(routine.id);
      }
    },
    onDeleteRequest: () => setConfirm("delete"),
    onEdit: () => {
      if (routine) {
        openModal("routines_routine_form", { id: routine.id });
      }
    },
    onFlashDismiss: dismissFlash,
    // Spec 187 FR 3: "+ Link expenses" opens the modal of the routine (also pinned at the bottom of the phone Expenses tab).
    onLinkExpenses: () => {
      if (routine) {
        openModal("routines_link_expenses", { routineId: routine.id });
      }
    },
    onMenuClose: () => setMenuOpen(false),
    onMenuOpen: () => setMenuOpen(true),
    onMoveConfirm: () => {
      if (routine && families[0]) {
        move.mutate({
          familyId: families[0].id,
          id: routine.id,
          locale: languageTag,
        });
      }
    },
    onMoveRequest,
    onNewTask: () => {
      if (routine) {
        openModal("routines_task_form", { routineId: routine.id });
      }
    },
    onNotices: () => {
      if (routine) {
        openModal("routines_notices", { routineId: routine.id });
      }
    },
    onReactivate: () => {
      if (routine) {
        reactivate.mutate(routine.id);
      }
    },
    onReactivateTask: (taskId: string) => reactivateTask.mutate(taskId),
    onRetry: async () => query.refetch(),
    onRoomFilterChange: setRoomFilter,
    onSaveAsTemplate: () => {
      if (routine) {
        openModal("routines_save_template", { routineId: routine.id });
      }
    },
    onTabChange: (next: string) =>
      setTab(next === "expenses" ? "expenses" : "tasks"),
    onTaskPress: (taskId: string) => {
      if (routine) {
        openModal("routines_task_form", { id: taskId, routineId: routine.id });
      }
    },
    onTurns: (taskId: string) => openModal("routines_task_turns", { taskId }),
    // Spec 182 FR 2: the history of a task is a screen of its own (also for archived tasks and a read-only routine).
    onViewHistory: (taskId: string) =>
      router.push(`/routines/tasks/${taskId}/history` as never),
    readOnly,
    roomChips,
    roomFilter: activeRoomFilter,
    roomOf: (roomId: null | string) => {
      const room = roomOf(roomId);

      return room ? { dot: room.color, name: room.name } : undefined;
    },
    rotationCount,
    routine,
    stockCleared: stockClearedUI(stockCleared, t),
    tab,
    // The active tasks as the Expenses tab needs them (names for the change-task dialog).
    taskRefs: detail?.tasks ?? [],
    tasks,
    taskTotal,
    writable,
  };
}
