import { useLocalSearchParams } from "expo-router";
import { useState } from "react";

import { useUser } from "@application/providers/user";
import { useCases } from "@application/useCases";
import { RoutineTurnRow } from "@domain/entities/routine/RoutineEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import {
  SwapMenuItem,
  turnRowMenuItems,
} from "@domain/services/routine/routineSwapRules";
import { useTranslation } from "@presentation/i18n";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import invalidateRoutines from "@screens/Routine/hooks/invalidateRoutines";
import useRoutineMembers from "@screens/Routine/hooks/useRoutineMembers";
import useTaskTurns from "@screens/Routine/hooks/useTaskTurns";
import { localToday } from "@screens/Routine/models/dates";
import { routineTimeLabel } from "@screens/Routine/models/routineSummary";
import { shortDay } from "@screens/Routine/models/swapText";

export type TaskTurnsVM = ReturnType<typeof useTaskTurnsViewModel>;

export default useTaskTurnsViewModel;

// Spec 177 FR 23: the next 14 days of a rotation or single-assignee task: each due date with its owner, the "swapped",
// "changed" and "Request sent" badges and the same menu as Today.
function useTaskTurnsViewModel() {
  const { t } = useTranslation();
  const { closeModal, openModal } = useModalNavigation();
  const { taskId } = useLocalSearchParams<{ taskId?: string }>();
  const meId = useUser().data?.profile?.id ?? "";
  const turns = useTaskTurns(taskId);
  const task = turns.data?.task;
  const { members } = useRoutineMembers(OwnerType.FAMILY, task?.familyId);
  const [menuFor, setMenuFor] = useState<null | string>(null);
  const today = localToday();
  function nameOf(id: null | string) {
    return id === meId
      ? t("routines.today.you")
      : (members.find((member) => member.userId === id)?.name ??
          t("routines.formerMember"));
  }

  function badgeOf(row: RoutineTurnRow): null | string {
    if (row.override) {
      return t(
        row.override.source === "DIRECT"
          ? "routines.swap.row.changed"
          : "routines.swap.row.swapped",
        { owner: nameOf(row.override.userId) },
      );
    }

    return row.request?.status === "OPEN" ? t("routines.swap.row.sent") : null;
  }

  // The menu closes and the list with it, then the next modal opens one tick later (a push right after a close is lost).
  function open(
    modal: "routines_change_owner" | "routines_swap_request",
    params: Record<string, string>,
  ) {
    closeModal();
    setTimeout(() => openModal(modal, params), 0);
  }

  async function cancel(requestId: string) {
    await useCases.cancelSwapRequestUseCase.execute(requestId);
    await invalidateRoutines();
  }

  return {
    isEmpty: !!turns.data && turns.data.items.length === 0,
    isLoading: turns.isFetching && !turns.data,
    menuFor,
    onAction: async (item: SwapMenuItem, date: string, requestId?: string) => {
      if (item === "cancel" && requestId) {
        await cancel(requestId);

        return;
      }

      const params = { dueDate: date, taskId: taskId ?? "" };

      if (item === "change") {
        open("routines_change_owner", params);
      } else if (item === "pass" || item === "swap") {
        open("routines_swap_request", {
          ...params,
          kind: item === "swap" ? "SWAP" : "PASS",
        });
      }
    },
    onCancel: closeModal,
    onMenu: setMenuFor,
    rows: (turns.data?.items ?? []).map((row) => {
      const badge = badgeOf(row);
      const items: SwapMenuItem[] = turnRowMenuItems({ meId, row, today });

      return {
        badge,
        date: row.dueDate,
        items,
        label: `${shortDay(row.dueDate, t)} · ${task ? routineTimeLabel(task.time, t) : ""}`,
        owner:
          row.ownerUserId === null
            ? t("routines.turns.nobody")
            : t("routines.turns.owner", { name: nameOf(row.ownerUserId) }),
        requestId: row.request?.id,
      };
    }),
    subtitle: task
      ? t("routines.turns.subtitle", {
          routine: task.routineName,
          task: task.name,
        })
      : "",
    title: t("routines.turns.title"),
  };
}
