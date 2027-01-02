import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";

import { useCases } from "@application/useCases";
import { RoutineRefused } from "@domain/entities/errors";
import { REDEMPTION_NOTE_MAX } from "@domain/entities/routine/RoutinePointsEntities";
import { useMutation } from "@infrastructure/fetcher";
import { useLocaleTag, useTranslation } from "@presentation/i18n";
import { TranslationKeys } from "@presentation/i18n/types";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import invalidateRoutines from "@screens/Routine/hooks/invalidateRoutines";
import useRoutinePoints from "@screens/Routine/hooks/useRoutinePoints";
import { routineErrorKey } from "@screens/Routine/models/routineErrors";

import { confirmerNames, redeemLines } from "../models/redeemUIModel";

export type RedeemVM = ReturnType<typeof useRedeemViewModel>;

export default useRedeemViewModel;

// Spec 189 FR 14: ask for a reward. The points stay reserved until another member answers. `NOT_ENOUGH_POINTS` says how
// many are available (`details.available`), a reward archived meanwhile says so.
function useRedeemViewModel() {
  const { t } = useTranslation();
  const languageTag = useLocaleTag();
  const { closeModal } = useModalNavigation();
  const params = useLocalSearchParams<{
    familyId?: string;
    rewardId?: string;
  }>();
  const points = useRoutinePoints(params.familyId);
  const overview = points.data;
  const reward = overview?.rewards.find((item) => item.id === params.rewardId);
  const me = overview?.members.find((member) => member.isMe);
  const others = (overview?.members ?? []).filter((member) => !member.isMe);
  const available = me?.available ?? 0;
  const [note, setNote] = useState("");
  const format = new Intl.NumberFormat(languageTag);

  const write = useMutation<void, unknown>({
    cacheKey: [useCases.requestRedemptionUseCase.uniqueName],
    fetch: async () =>
      useCases.requestRedemptionUseCase.execute({
        note: note.trim() === "" ? undefined : note.trim(),
        rewardId: params.rewardId ?? "",
      }),
  });

  useEffect(() => {
    if (write.status === "success") {
      void invalidateRoutines();
      closeModal();
    }
  }, [write.status]);

  function errorText(): string | undefined {
    const error = write.error;

    if (!error) {
      return undefined;
    }

    if (
      error instanceof RoutineRefused &&
      error.routineCode === "NOT_ENOUGH_POINTS"
    ) {
      return t("routines.points.redeem.notEnough", {
        count: format.format(error.details.available ?? available),
      });
    }

    return t(routineErrorKey(error) as TranslationKeys);
  }

  const enough = !!reward && reward.points <= available;

  return {
    canSubmit: !!reward && enough && !write.isFetching,
    counter: `${note.length}/${REDEMPTION_NOTE_MAX}`,
    description: reward?.description,
    errorText: errorText(),
    explain:
      others.length === 0
        ? t("routines.points.redeem.explainAlone")
        : t("routines.points.redeem.explain", {
            names: confirmerNames(
              others.map((member) => member.name),
              languageTag,
            ),
          }),
    isSaving: write.isFetching,
    lines: reward ? redeemLines(available, reward.points, t, format) : [],
    note,
    onCancel: closeModal,
    onNoteChange: (value: string) =>
      setNote(value.slice(0, REDEMPTION_NOTE_MAX)),
    onSubmit: () => write.mutate(),
    rewardName: reward?.name ?? "",
    shortText:
      reward && !enough
        ? t("routines.points.redeem.notEnough", {
            count: format.format(available),
          })
        : undefined,
  };
}
