import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";

import { useCases } from "@application/useCases";
import { useMutation } from "@infrastructure/fetcher";
import { useLocaleTag, useTranslation } from "@presentation/i18n";
import { TranslationKeys } from "@presentation/i18n/types";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import invalidateRoutines from "@screens/Routine/hooks/invalidateRoutines";
import useRoutinePoints from "@screens/Routine/hooks/useRoutinePoints";
import { monthTitle } from "@screens/Routine/models/pointsMonth";
import { routineErrorKey } from "@screens/Routine/models/routineErrors";
import { digitsOnly } from "@screens/Routine/Points/models/digits";

import {
  GOAL_FORM_LIMITS,
  GoalFormValues,
  validateGoal,
} from "../models/goalForm";

export type GoalVM = ReturnType<typeof useGoalViewModel>;

export default useGoalViewModel;

// Spec 189 FR 18, 19: set, replace or remove the monthly goal of a family. It repeats every month until changed; the
// right column shows what the family earned in the last closed months.
function useGoalViewModel() {
  const { t } = useTranslation();
  const languageTag = useLocaleTag();
  const { closeModal } = useModalNavigation();
  const params = useLocalSearchParams<{ familyId?: string }>();
  const overview = useRoutinePoints(params.familyId).data;
  const goal = overview?.goal;
  const [values, setValues] = useState<GoalFormValues>({
    points: "",
    reward: "",
  });
  const [filled, setFilled] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const format = new Intl.NumberFormat(languageTag);

  // The form fills once, when the current goal arrives.
  useEffect(() => {
    if (goal && !filled) {
      setFilled(true);
      setValues({ points: String(goal.points), reward: goal.reward });
    }
  }, [goal, filled]);

  const save = useMutation<void, unknown>({
    cacheKey: [useCases.setRoutinePointsGoalUseCase.uniqueName],
    fetch: async () => {
      await useCases.setRoutinePointsGoalUseCase.execute({
        familyId: params.familyId ?? "",
        points: Number(values.points),
        reward: values.reward.trim(),
      });
    },
  });
  const remove = useMutation<void, unknown>({
    cacheKey: [useCases.clearRoutinePointsGoalUseCase.uniqueName],
    fetch: async () =>
      useCases.clearRoutinePointsGoalUseCase.execute(params.familyId ?? ""),
  });

  useEffect(() => {
    if (save.status === "success" || remove.status === "success") {
      void invalidateRoutines();
      closeModal();
    }
  }, [save.status, remove.status]);

  const errors = validateGoal(values);
  const failure = save.error ?? remove.error;

  return {
    canRemove: !!goal && !remove.isFetching,
    counter: `${values.reward.length}/${GOAL_FORM_LIMITS.reward}`,
    formError: failure ? t(routineErrorKey(failure)) : undefined,
    isSaving: save.isFetching,
    months: (goal?.months ?? []).map((item) => ({
      earned: format.format(item.earned),
      label: monthTitle(item.month, languageTag),
      month: item.month,
    })),
    onCancel: closeModal,
    onPointsChange: (value: string) =>
      setValues((current) => ({ ...current, points: digitsOnly(value) })),
    onRemove: () => remove.mutate(),
    onRewardChange: (value: string) =>
      setValues((current) => ({
        ...current,
        reward: value.slice(0, GOAL_FORM_LIMITS.reward),
      })),
    onSubmit: () => {
      setSubmitted(true);

      if (!errors.points && !errors.reward) {
        save.mutate();
      }
    },
    pointsError:
      submitted && errors.points
        ? t(errors.points as TranslationKeys)
        : undefined,
    rewardError:
      submitted && errors.reward
        ? t(errors.reward as TranslationKeys)
        : undefined,
    values,
  };
}
