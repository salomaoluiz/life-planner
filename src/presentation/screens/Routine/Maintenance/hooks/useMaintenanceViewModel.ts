import { router } from "expo-router";
import { useState } from "react";

import { useUser } from "@application/providers/user";
import { routineKeys } from "@application/queryKeys/routineKeys";
import { useCases } from "@application/useCases";
import { RoutinesPage } from "@domain/entities/routine/RoutineEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import { useQuery } from "@infrastructure/fetcher";
import useOwners from "@presentation/hooks/useOwners";
import { useLocaleTag, useTranslation } from "@presentation/i18n";
import { ALL_OWNERS } from "@screens/Financial/models/ownerOptions";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import useMinuteClock from "@screens/Routine/hooks/useMinuteClock";
import useOccurrenceMutations from "@screens/Routine/hooks/useOccurrenceMutations";
import useRoutineMaintenance from "@screens/Routine/hooks/useRoutineMaintenance";
import routineTestIds from "@screens/Routine/testIds";

import {
  ALL_ROOMS,
  MaintenanceRowUI,
  roomChipsOf,
  toMaintenanceSections,
  totalOf,
} from "../models/maintenanceRows";
import useMaintenanceUiState from "./useMaintenanceUiState";

export interface MaintenanceOwnerChip {
  id: string;
  label: string;
  testID: string;
  value: string;
}

export type MaintenanceVM = ReturnType<typeof useMaintenanceViewModel>;

export default useMaintenanceViewModel;

const ids = routineTestIds.maintenance;
const HOME_MAINTENANCE_PRESET = "HOME_MAINTENANCE";

// Spec 185 FR 20-23: the Maintenance screen. One read (`GET /routines/maintenance`) of the chosen owner; the room chips,
// the sections and the texts are views over it; the owner and room filters live in the UI-state store of the device.
function useMaintenanceViewModel() {
  const { t } = useTranslation();
  const languageTag = useLocaleTag();
  const { openModal } = useModalNavigation();
  const profile = useUser().data?.profile;
  const meId = profile?.id ?? "";
  const owners = useOwners().data;
  const ui = useMaintenanceUiState(meId);
  const [newOpen, setNewOpen] = useState(false);
  const [newRoutineId, setNewRoutineId] = useState<string>();
  const clock = useMinuteClock();
  const mutations = useOccurrenceMutations({ clock, meId });
  const ownerId = ui.ownerId === ALL_OWNERS ? undefined : ui.ownerId;
  const query = useRoutineMaintenance({ ownerId });
  const maintenance = query.data;
  const routinesQuery = useQuery<RoutinesPage>({
    cacheKey: routineKeys.list(ALL_OWNERS, false),
    enabled: newOpen,
    fetch: async () => useCases.getRoutinesUseCase.execute({ archived: false }),
  });

  const readable = owners ?? [];
  const personal = readable.find((owner) => owner.type === OwnerType.USER);
  const families = readable
    .filter((owner) => owner.type === OwnerType.FAMILY)
    .sort(
      (a, b) =>
        Number(a.archived) - Number(b.archived) || a.name.localeCompare(b.name),
    );
  const ownerChips: MaintenanceOwnerChip[] =
    readable.length > 1
      ? [
          {
            id: "all",
            label: t("routines.today.chipAll"),
            testID: ids.ownerChip("ALL"),
            value: ALL_OWNERS,
          },
          ...(personal
            ? [
                {
                  id: "personal",
                  label: t("routines.today.chipPersonal"),
                  testID: ids.ownerChip(personal.id),
                  value: personal.id,
                },
              ]
            : []),
          ...families.map((family) => ({
            id: family.id,
            label: family.name,
            testID: ids.ownerChip(family.id),
            value: family.id,
          })),
        ]
      : [];

  // A saved room that does not exist for this owner anymore falls back to every room.
  const roomChips = maintenance ? roomChipsOf(maintenance, t) : [];
  const roomFilter = roomChips.some((chip) => chip.id === ui.roomId)
    ? ui.roomId
    : ALL_ROOMS;
  const sections = maintenance
    ? toMaintenanceSections({ languageTag, maintenance, roomFilter, t })
    : [];
  const writableRoutines = (routinesQuery.data?.items ?? []).filter(
    (routine) =>
      !routine.readOnly &&
      (ownerId === undefined || routine.owner.id === ownerId),
  );

  const firstRoutineId = writableRoutines.find(Boolean)?.id;

  // Menu entries and buttons open a modal route or a screen: the menu has closed first, so the push waits one tick (a push
  // right after a close is swallowed).
  function openLater(open: () => void) {
    setTimeout(open, 0);
  }

  function roomsOwner(): undefined | { ownerId: string; ownerType: OwnerType } {
    const chosen = readable.find((owner) => owner.id === ownerId);

    if (chosen) {
      return { ownerId: chosen.id, ownerType: chosen.type };
    }

    return personal
      ? { ownerId: personal.id, ownerType: OwnerType.USER }
      : undefined;
  }

  function openTaskForm(routineId: string) {
    openLater(() =>
      openModal("routines_task_form", { maintenance: "ON", routineId }),
    );
  }

  return {
    anyReadOnly: sections.some((section) =>
      section.rows.some((row) => row.readOnly),
    ),
    emptyAll: !!maintenance && totalOf(maintenance) === 0,
    errorKey:
      query.error && !maintenance
        ? ("routines.maintenance.error" as const)
        : undefined,
    isEmptyFiltered:
      !!maintenance && totalOf(maintenance) > 0 && sections.length === 0,
    isLoading: query.isFetching && !maintenance,
    mutations,
    newSheet: {
      onChange: setNewRoutineId,
      onClose: () => setNewOpen(false),
      onContinue: () => {
        const routineId = newRoutineId ?? firstRoutineId;

        if (!routineId) {
          return;
        }

        setNewOpen(false);
        openTaskForm(routineId);
      },
      onCreateRoutine: () => {
        setNewOpen(false);
        openLater(() => openModal("routines_new"));
      },
      onUseTemplate: () => {
        setNewOpen(false);
        openLater(() =>
          openModal("routines_new", { presetKey: HOME_MAINTENANCE_PRESET }),
        );
      },
      open: newOpen,
      options: writableRoutines.map((routine) => ({
        label: routine.name,
        value: routine.id,
      })),
      value: newRoutineId ?? firstRoutineId,
    },
    onEdit: (row: MaintenanceRowUI) =>
      openLater(() =>
        openModal("routines_task_form", {
          id: row.taskId,
          routineId: row.routineId,
        }),
      ),
    onMarkDone: (row: MaintenanceRowUI) => {
      if (row.dueDate === null) {
        return;
      }

      openModal("routines_mark_done", {
        dueDate: row.dueDate,
        routineId: row.routineId,
        taskId: row.taskId,
      });
    },
    onNew: () => setNewOpen(true),
    onOpenRoutine: (row: MaintenanceRowUI) =>
      openLater(() =>
        router.push(`/routines/detail/${row.routineId}` as never),
      ),
    onOwnerChange: ui.setOwnerId,
    onRetry: async () => query.refetch(),
    onRoomChange: ui.setRoomId,
    onRooms: () => {
      const owner = roomsOwner();

      if (owner) {
        openModal("routines_rooms", owner);
      }
    },
    onSkip: (row: MaintenanceRowUI) => {
      if (row.dueDate === null) {
        return;
      }

      openLater(() =>
        openModal("routines_skip", {
          date: maintenance?.today,
          dueDate: row.dueDate ?? undefined,
          ownerId: row.ownerId,
          routineId: row.routineId,
          taskId: row.taskId,
        }),
      );
    },
    onUseTemplate: () =>
      openModal("routines_new", { presetKey: HOME_MAINTENANCE_PRESET }),
    onViewHistory: (row: MaintenanceRowUI) =>
      openLater(() =>
        router.push(`/routines/tasks/${row.taskId}/history` as never),
      ),
    ownerChips,
    ownerFilter: ui.ownerId,
    roomChips,
    roomFilter,
    sections,
  };
}
