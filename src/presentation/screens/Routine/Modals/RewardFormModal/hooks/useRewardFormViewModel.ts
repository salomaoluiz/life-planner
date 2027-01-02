import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";

import { useCases } from "@application/useCases";
import { RoutineRefused } from "@domain/entities/errors";
import {
  rewardScale,
  ROUTINE_POINTS_BY_WEIGHT,
} from "@domain/services/routine/routinePoints";
import { useMutation } from "@infrastructure/fetcher";
import { useLocaleTag, useTranslation } from "@presentation/i18n";
import { TranslationKeys } from "@presentation/i18n/types";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import invalidateRoutines from "@screens/Routine/hooks/invalidateRoutines";
import useRoutinePoints from "@screens/Routine/hooks/useRoutinePoints";
import { routineErrorKey } from "@screens/Routine/models/routineErrors";
import { digitsOnly } from "@screens/Routine/Points/models/digits";

import {
  pointsValue,
  REWARD_FORM_LIMITS,
  RewardFormValues,
  toRewardInput,
  validateReward,
} from "../models/rewardForm";

export type RewardFormVM = ReturnType<typeof useRewardFormViewModel>;

export default useRewardFormViewModel;

// Spec 189 FR 12: create, or edit (`id`), a family reward. `REWARD_NAME_TAKEN` reads under the name; an edit only changes
// future requests. "Archive" is the delete (the API keeps what was requested).
function useRewardFormViewModel() {
  const { t } = useTranslation();
  const languageTag = useLocaleTag();
  const { closeModal } = useModalNavigation();
  const params = useLocalSearchParams<{ familyId?: string; id?: string }>();
  const editing = !!params.id;
  const overview = useRoutinePoints(params.familyId).data;
  const existing = overview?.rewards.find((reward) => reward.id === params.id);
  const [values, setValues] = useState<RewardFormValues>({
    description: "",
    name: "",
    points: "",
  });
  const [filled, setFilled] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  // The edit form fills once, when the reward arrives.
  useEffect(() => {
    if (existing && !filled) {
      setFilled(true);
      setValues({
        description: existing.description ?? "",
        name: existing.name,
        points: String(existing.points),
      });
    }
  }, [existing, filled]);

  const write = useMutation<void, unknown>({
    cacheKey: [
      editing
        ? useCases.updateRoutineRewardUseCase.uniqueName
        : useCases.createRoutineRewardUseCase.uniqueName,
    ],
    fetch: async () => {
      const input = toRewardInput(values);

      if (editing) {
        await useCases.updateRoutineRewardUseCase.execute({
          // An empty description clears it on the server.
          description: input.description ?? null,
          id: params.id as string,
          name: input.name,
          points: input.points,
        });

        return;
      }

      await useCases.createRoutineRewardUseCase.execute({
        ...input,
        familyId: params.familyId ?? "",
      });
    },
  });
  const archive = useMutation<void, unknown>({
    cacheKey: [useCases.archiveRewardUseCase.uniqueName],
    fetch: async () =>
      useCases.archiveRewardUseCase.execute(params.id as string),
  });

  useEffect(() => {
    if (write.status === "success" || archive.status === "success") {
      void invalidateRoutines();
      closeModal();
    }
  }, [write.status, archive.status]);

  const errors = validateReward(values);
  const failure = write.error ?? archive.error;
  const nameTaken =
    failure instanceof RoutineRefused &&
    failure.routineCode === "REWARD_NAME_TAKEN";
  const table = overview?.pointsByWeight ?? ROUTINE_POINTS_BY_WEIGHT;
  const typed = pointsValue(values.points);
  const format = new Intl.NumberFormat(languageTag);

  function nameError(): string | undefined {
    if (submitted && errors.name) {
      return t(errors.name as TranslationKeys);
    }

    return nameTaken ? t("routines.errors.REWARD_NAME_TAKEN") : undefined;
  }

  function set(change: Partial<RewardFormValues>) {
    setValues((current) => ({ ...current, ...change }));
  }

  return {
    archiveLabel: t("routines.points.reward.archive"),
    canArchive: editing && !!existing && !archive.isFetching,
    canSubmit: !write.isFetching && (editing ? filled : true),
    descriptionCounter: `${values.description.length}/${REWARD_FORM_LIMITS.description}`,
    editing,
    // The estimate of the typed value ("80 points are about 4 medium tasks"); absent until a value is typed.
    estimate:
      typed > 0
        ? t("routines.points.rewardForm.estimate", {
            count: rewardScale(typed),
            points: format.format(typed),
          })
        : undefined,
    formError: failure && !nameTaken ? t(routineErrorKey(failure)) : undefined,
    isSaving: write.isFetching,
    nameError: nameError(),
    onArchive: () => archive.mutate(),
    onCancel: closeModal,
    onDescriptionChange: (value: string) =>
      set({ description: value.slice(0, REWARD_FORM_LIMITS.description) }),
    onNameChange: (value: string) =>
      set({ name: value.slice(0, REWARD_FORM_LIMITS.name) }),
    onPointsChange: (value: string) => set({ points: digitsOnly(value) }),
    onSubmit: () => {
      setSubmitted(true);

      if (!errors.name && !errors.points) {
        write.mutate();
      }
    },
    pointsError:
      submitted && errors.points
        ? t(errors.points as TranslationKeys)
        : undefined,
    scale: Object.entries(table)
      .sort(([a], [b]) => Number(a) - Number(b))
      .map(([weight, points]) => ({
        label: t(`routines.tasks.form.weight.${weight}` as TranslationKeys),
        points: t("routines.points.reward.points", { count: points }),
        weight,
      })),
    values,
  };
}
