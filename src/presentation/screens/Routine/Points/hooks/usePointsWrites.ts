import { useEffect } from "react";

import { useCases } from "@application/useCases";
import { useMutation } from "@infrastructure/fetcher";
import { TranslationKeys } from "@presentation/i18n/types";
import invalidateRoutines from "@screens/Routine/hooks/invalidateRoutines";
import { routineErrorKey } from "@screens/Routine/models/routineErrors";

// Spec 189 FR 5, 15: the writes of the Points screen: turn the switch on, and confirm, refuse or cancel a request. Each
// one refreshes every routine read (balances, badge, Home) and exposes the text of the last refusal.
function usePointsWrites() {
  const enable = useMutation<string, unknown>({
    cacheKey: [useCases.setRoutinePointsEnabledUseCase.uniqueName],
    fetch: async (familyId) =>
      useCases.setRoutinePointsEnabledUseCase.execute({
        enabled: true,
        familyId,
      }),
  });
  const confirm = useMutation<string, unknown>({
    cacheKey: [useCases.confirmRedemptionUseCase.uniqueName],
    fetch: async (id) => useCases.confirmRedemptionUseCase.execute(id),
  });
  const refuse = useMutation<string, unknown>({
    cacheKey: [useCases.refuseRedemptionUseCase.uniqueName],
    fetch: async (id) => useCases.refuseRedemptionUseCase.execute({ id }),
  });
  const cancel = useMutation<string, unknown>({
    cacheKey: [useCases.cancelRedemptionUseCase.uniqueName],
    fetch: async (id) => useCases.cancelRedemptionUseCase.execute(id),
  });
  const all = [enable, confirm, refuse, cancel];
  const statuses = all.map((write) => write.status).join("|");

  useEffect(() => {
    if (all.some((write) => write.status === "success")) {
      void invalidateRoutines();
    }
  }, [statuses]);

  const failed = all.find((write) => write.error);
  // A request that was answered meanwhile (409) refreshes the screen and says so.
  const errorKey: TranslationKeys | undefined = failed
    ? routineErrorKey(failed.error)
    : undefined;

  return {
    busy: all.some((write) => write.isFetching),
    cancel: (id: string) => cancel.mutate(id),
    confirm: (id: string) => confirm.mutate(id),
    enable: (familyId: string) => enable.mutate(familyId),
    errorKey,
    refuse: (id: string) => refuse.mutate(id),
  };
}

export default usePointsWrites;
