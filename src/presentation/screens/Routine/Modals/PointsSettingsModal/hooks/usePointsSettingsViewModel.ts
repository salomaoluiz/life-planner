import { useLocalSearchParams } from "expo-router";
import { useEffect } from "react";

import { useCases } from "@application/useCases";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import { useMutation } from "@infrastructure/fetcher";
import useOwners from "@presentation/hooks/useOwners";
import { useLocaleTag, useTranslation } from "@presentation/i18n";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import invalidateRoutines from "@screens/Routine/hooks/invalidateRoutines";
import useRoutinePoints from "@screens/Routine/hooks/useRoutinePoints";
import { shortDay } from "@screens/Routine/models/dates";
import { routineErrorKey } from "@screens/Routine/models/routineErrors";

export type PointsSettingsVM = ReturnType<typeof usePointsSettingsViewModel>;

export default usePointsSettingsViewModel;

// Spec 189 FR 1-3: the switch of ONE family (the one open in Points). Any member turns it on or off; an archived
// family keeps it read only. The change applies at once and refreshes every routine read.
function usePointsSettingsViewModel() {
  const { t } = useTranslation();
  const languageTag = useLocaleTag();
  const { closeModal } = useModalNavigation();
  const params = useLocalSearchParams<{ familyId?: string }>();
  const familyId = params.familyId ?? "";
  const family = (useOwners().data ?? []).find(
    (owner) => owner.type === OwnerType.FAMILY && owner.id === familyId,
  );
  const overview = useRoutinePoints(familyId).data;
  const enabled = overview?.enabled ?? false;

  const write = useMutation<boolean, unknown>({
    cacheKey: [useCases.setRoutinePointsEnabledUseCase.uniqueName],
    fetch: async (value) => {
      await useCases.setRoutinePointsEnabledUseCase.execute({
        enabled: value,
        familyId,
      });
    },
  });

  useEffect(() => {
    if (write.status === "success") {
      void invalidateRoutines();
    }
  }, [write.status]);

  function statusText(): string {
    if (!overview) {
      return "";
    }

    return enabled && overview.enabledAt
      ? t("routines.points.settings.on", {
          date: shortDay(overview.enabledAt.slice(0, 10), languageTag),
        })
      : t("routines.points.settings.off");
  }

  return {
    busy: write.isFetching,
    enabled,
    errorText: write.error ? t(routineErrorKey(write.error)) : undefined,
    familyId,
    hint: t("routines.points.settings.hint"),
    label: t("routines.points.settings.switch", { family: family?.name ?? "" }),
    onClose: closeModal,
    onToggle: (value: boolean) => write.mutate(value),
    readOnly: overview?.readOnly ?? !!family?.archived,
    status: statusText(),
  };
}
