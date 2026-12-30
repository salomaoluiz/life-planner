import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";

import { useCases } from "@application/useCases";
import { RoutineStale } from "@domain/entities/errors";
import { SWAP_MESSAGE_MAX } from "@domain/entities/routine/RoutineEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import { addDays, mondayOf } from "@domain/services/routine/routineSchedule";
import { useMutation } from "@infrastructure/fetcher";
import { useLocaleTag, useTranslation } from "@presentation/i18n";
import { TranslationKeys } from "@presentation/i18n/types";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import invalidateRoutines from "@screens/Routine/hooks/invalidateRoutines";
import useRoutineBalance from "@screens/Routine/hooks/useRoutineBalance";
import useRoutineMembers from "@screens/Routine/hooks/useRoutineMembers";
import useTaskTurns from "@screens/Routine/hooks/useTaskTurns";
import { localToday } from "@screens/Routine/models/dates";
import { routineErrorKey } from "@screens/Routine/models/routineErrors";
import { occurrenceWhen, shortDay } from "@screens/Routine/models/swapText";

import {
  computedOwner,
  loadAfter,
  nextOwners,
} from "../models/changeOwnerUIModel";

export type ChangeOwnerVM = ReturnType<typeof useChangeOwnerViewModel>;

export default useChangeOwnerViewModel;

const NEXT_DATES = 2;

// Spec 177 FR 15, 22: change whose turn it is for one date. No acceptance: it applies now. Choosing the computed owner
// undoes the change (the same write).
function useChangeOwnerViewModel() {
  const { t } = useTranslation();
  const languageTag = useLocaleTag();
  const { closeModal } = useModalNavigation();
  const params = useLocalSearchParams<{ dueDate?: string; taskId?: string }>();
  const dueDate = params.dueDate ?? "";
  const today = localToday();
  const turns = useTaskTurns(
    params.taskId,
    dueDate < today ? dueDate : today,
    dueDate > addDays(today, 14) ? dueDate : addDays(today, 14),
  );
  const task = turns.data?.task;
  const rows = turns.data?.items ?? [];
  const row = rows.find((item) => item.dueDate === dueDate);
  const { members } = useRoutineMembers(OwnerType.FAMILY, task?.familyId);
  const balance = useRoutineBalance(task?.familyId, mondayOf(dueDate || today));
  const current = row?.ownerUserId ?? null;
  const computed = computedOwner(row);
  const [chosen, setChosen] = useState<null | string>(null);
  const [reason, setReason] = useState("");
  const selected = chosen ?? current;
  function nameOf(id: null | string) {
    return (
      members.find((member) => member.userId === id)?.name ??
      t("routines.formerMember")
    );
  }
  const loads = new Map(
    (balance.data?.members ?? []).map((member) => [
      member.userId,
      member.planned,
    ]),
  );
  const weight = task?.weight ?? 0;

  const write = useMutation<void, unknown>({
    cacheKey: [useCases.setOccurrenceOwnerUseCase.uniqueName],
    fetch: async () =>
      useCases.setOccurrenceOwnerUseCase.execute({
        dueDate,
        reason: reason.trim() === "" ? undefined : reason.trim(),
        taskId: params.taskId ?? "",
        userId: selected ?? "",
      }),
  });

  useEffect(() => {
    if (write.status === "success") {
      void invalidateRoutines();
      closeModal();
    }
  }, [write.status]);

  function errorKey(): TranslationKeys | undefined {
    if (!write.error) {
      return undefined;
    }

    return write.error instanceof RoutineStale
      ? "routines.swap.error.notOpen"
      : routineErrorKey(write.error);
  }

  function loadLine(userId: string): string | undefined {
    const planned = loads.get(userId);

    if (planned === undefined || weight === 0 || userId === current) {
      return undefined;
    }

    return t("routines.swap.change.load", {
      from: planned,
      to: loadAfter(planned, weight, "other"),
    });
  }

  const backToComputed =
    row?.override !== null && row !== undefined && selected === computed;
  const dayText = shortDay(dueDate, t);
  const next = nextOwners(rows, dueDate, NEXT_DATES);
  const lines =
    task && selected
      ? [
          `• ${t("routines.swap.change.only", { date: dayText, from: nameOf(current), to: nameOf(selected) })}`,
          ...(next.length > 0 && task
            ? [
                `• ${t("routines.swap.change.rotation", {
                  dates: next
                    .map(
                      (item) =>
                        `${shortDay(item.dueDate, t)} ${nameOf(item.ownerUserId)}`,
                    )
                    .join(", "),
                })}`,
              ]
            : []),
          `• ${t("routines.swap.change.noAccept", { names: [nameOf(current), nameOf(selected)].join(", ") })}`,
          `• ${t("routines.swap.change.history", { date: dayText, from: nameOf(current), to: nameOf(selected) })}`,
        ]
      : [];

  return {
    canSubmit: !!selected && selected !== current && !write.isFetching && !!row,
    counter: t("routines.swap.change.reasonCounter", { count: reason.length }),
    errorKey: errorKey(),
    isSaving: write.isFetching,
    lines,
    members: members.map((member) => ({
      isCurrent: member.userId === current,
      load: loadLine(member.userId),
      name: member.isSelf ? t("routines.today.you") : member.name,
      photoUrl: member.photoUrl,
      selected: member.userId === selected,
      sub:
        member.userId === current
          ? t("routines.swap.change.byRotation")
          : undefined,
      userId: member.userId,
    })),
    onCancel: closeModal,
    onPick: (userId: string) => setChosen(userId),
    onReasonChange: (value: string) =>
      setReason(value.slice(0, SWAP_MESSAGE_MAX)),
    onSubmit: () => write.mutate(),
    reason,
    submitLabel: t(
      backToComputed
        ? "routines.swap.change.back"
        : "routines.swap.change.submit",
      { name: nameOf(selected) },
    ),
    subtitle: task
      ? t("routines.swap.change.subtitle", {
          day: dayText,
          routine: task.routineName,
          task: task.name,
          time: occurrenceWhen({
            dueDate,
            languageTag,
            t,
            time: task.time,
            today,
          }),
        })
      : "",
  };
}
