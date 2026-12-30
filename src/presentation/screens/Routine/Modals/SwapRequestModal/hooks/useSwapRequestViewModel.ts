import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";

import { useCases } from "@application/useCases";
import { RoutineStale } from "@domain/entities/errors";
import {
  RoutineSwapKind,
  SWAP_MESSAGE_MAX,
} from "@domain/entities/routine/RoutineEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import {
  SWAP_FAMILY_TARGET,
  validateSwapDraft,
} from "@domain/services/routine/routineSwapRules";
import { useMutation } from "@infrastructure/fetcher";
import { useLocaleTag, useTranslation } from "@presentation/i18n";
import { TranslationKeys } from "@presentation/i18n/types";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import invalidateRoutines from "@screens/Routine/hooks/invalidateRoutines";
import useRoutineMembers from "@screens/Routine/hooks/useRoutineMembers";
import useSwapOptions from "@screens/Routine/hooks/useSwapOptions";
import useTaskTurns from "@screens/Routine/hooks/useTaskTurns";
import { localToday } from "@screens/Routine/models/dates";
import { routineErrorKey } from "@screens/Routine/models/routineErrors";
import { routineTimeLabel } from "@screens/Routine/models/routineSummary";
import { occurrenceWhen, shortDay } from "@screens/Routine/models/swapText";

import { expiryEstimate, summaryLines } from "../models/swapRequestUIModel";

export type SwapRequestVM = ReturnType<typeof useSwapRequestViewModel>;

export default useSwapRequestViewModel;

// PASS defaults to the whole family; SWAP needs a person, so "Whole family" falls to the first member.
function targetOf(
  kind: RoutineSwapKind,
  picked: null | string,
  firstMember: null | string,
): null | string {
  if (picked !== null && !(kind === "SWAP" && picked === SWAP_FAMILY_TARGET)) {
    return picked;
  }

  return kind === "SWAP" ? firstMember : SWAP_FAMILY_TARGET;
}

// Spec 177 FR 21: ask one person (or the family) to take the occurrence, or propose a swap with one of theirs.
function useSwapRequestViewModel() {
  const { t } = useTranslation();
  const languageTag = useLocaleTag();
  const { closeModal } = useModalNavigation();
  const params = useLocalSearchParams<{
    dueDate?: string;
    kind?: string;
    taskId?: string;
  }>();
  const dueDate = params.dueDate ?? "";
  const turns = useTaskTurns(params.taskId, dueDate, dueDate);
  const task = turns.data?.task;
  const { members } = useRoutineMembers(OwnerType.FAMILY, task?.familyId);
  const others = members.filter((member) => !member.isSelf);
  const [kind, setKind] = useState<RoutineSwapKind>(
    params.kind === "SWAP" ? "SWAP" : "PASS",
  );
  const [picked, setPicked] = useState<null | string>(null);
  const [option, setOption] = useState<null | {
    dueDate: string;
    taskId: string;
  }>(null);
  const [message, setMessage] = useState("");
  // PASS defaults to the whole family; SWAP needs a person: the first member.
  const targetId = targetOf(kind, picked, others[0]?.userId ?? null);
  const target = others.find((member) => member.userId === targetId);
  const options = useSwapOptions(
    task?.familyId,
    kind === "SWAP" && target ? target.userId : null,
  );
  const optionRows = options.data ?? [];
  const chosen =
    option === null
      ? null
      : (optionRows.find(
          (row) =>
            row.taskId === option.taskId && row.dueDate === option.dueDate,
        ) ?? null);
  const draft = { kind, message, option, targetId };
  const validity = validateSwapDraft(draft);
  const today = localToday();
  const targetName = target?.name ?? "";

  const send = useMutation<void, unknown>({
    cacheKey: [useCases.createSwapRequestUseCase.uniqueName],
    fetch: async () =>
      useCases.createSwapRequestUseCase.execute({
        dueDate,
        kind,
        message: message.trim() === "" ? undefined : message.trim(),
        ...(kind === "SWAP" && option
          ? { swapDueDate: option.dueDate, swapTaskId: option.taskId }
          : {}),
        targetUserId:
          targetId === SWAP_FAMILY_TARGET || targetId === null
            ? null
            : targetId,
        taskId: params.taskId ?? "",
      }),
  });

  useEffect(() => {
    if (send.status === "success") {
      void invalidateRoutines();
      closeModal();
    }
  }, [send.status]);

  function targetHintOf(): string {
    if (kind === "SWAP") {
      return t("routines.swap.modal.targetSwap");
    }

    return targetId === SWAP_FAMILY_TARGET
      ? t("routines.swap.modal.targetPass")
      : t("routines.swap.modal.targetPerson", { name: targetName });
  }

  function errorKey(): TranslationKeys | undefined {
    if (!send.error) {
      return undefined;
    }

    return send.error instanceof RoutineStale
      ? "routines.swap.error.notOpen"
      : routineErrorKey(send.error);
  }

  const taskInfo = task
    ? { dueDate, name: task.name, time: task.time }
    : undefined;

  return {
    canSend: validity.valid && !!task && !send.isFetching,
    counter: t("routines.swap.modal.noteCounter", { count: message.length }),
    errorKey: errorKey(),
    expires: taskInfo
      ? t("routines.swap.modal.expiresLine", {
          task: taskInfo.name,
          when: expiryEstimate({
            languageTag,
            occurrences: [
              taskInfo,
              ...(kind === "SWAP" && chosen ? [chosen] : []),
            ],
            t,
            today,
          }),
        })
      : "",
    isSending: send.isFetching,
    kind,
    message,
    onCancel: closeModal,
    onKindChange: (value: string) => {
      setKind(value === "SWAP" ? "SWAP" : "PASS");
      setOption(null);
    },
    onMessageChange: (value: string) =>
      setMessage(value.slice(0, SWAP_MESSAGE_MAX)),
    onOptionPick: (row: { dueDate: string; taskId: string }) =>
      setOption({ dueDate: row.dueDate, taskId: row.taskId }),
    onSend: () => send.mutate(),
    onTargetPick: (id: string) => {
      setPicked(id);
      setOption(null);
    },
    optionRows: optionRows.map((row) => ({
      key: `${row.taskId}.${row.dueDate}`,
      row,
      selected: option?.taskId === row.taskId && option.dueDate === row.dueDate,
      subtitle: `${shortDay(row.dueDate, t)} · ${routineTimeLabel(row.time, t)}`,
      trailing: t("routines.swap.modal.weight", { count: row.weight }),
    })),
    optionsError: !!options.error,
    optionsLoading: options.isFetching && !options.data,
    pickEmpty: t("routines.swap.modal.pickEmpty", { name: targetName }),
    pickHint: t("routines.swap.modal.pickHint", { name: targetName }),
    pickLabel: t("routines.swap.modal.pick", { name: targetName }),
    sendLabel: t(
      kind === "SWAP"
        ? "routines.swap.modal.sendSwap"
        : "routines.swap.modal.sendPass",
    ),
    showOptions: kind === "SWAP",
    subtitle: task
      ? t("routines.swap.modal.subtitle", {
          day: shortDay(dueDate, t),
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
    summaryLines: taskInfo
      ? summaryLines({
          kind,
          languageTag,
          option: chosen,
          t,
          targetFamily: targetId === SWAP_FAMILY_TARGET,
          targetName,
          task: taskInfo,
          today,
        })
      : [],
    summaryTitle:
      kind === "SWAP" || targetId !== SWAP_FAMILY_TARGET
        ? t("routines.swap.modal.summaryName", { name: targetName })
        : t("routines.swap.modal.summary"),
    targetHint: targetHintOf(),
    targetId,
    targets: [
      {
        disabled: kind === "SWAP",
        id: SWAP_FAMILY_TARGET,
        label: t("routines.swap.modal.family"),
      },
      ...others.map((member) => ({
        disabled: false,
        id: member.userId,
        label: member.name,
        photoUrl: member.photoUrl,
      })),
    ],
    title: t(
      kind === "SWAP"
        ? "routines.swap.modal.titleSwap"
        : "routines.swap.modal.titlePass",
    ),
  };
}
