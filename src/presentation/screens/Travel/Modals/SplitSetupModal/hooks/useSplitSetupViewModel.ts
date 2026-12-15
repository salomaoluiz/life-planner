import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";

import { travelKeys } from "@application/queryKeys/travelKeys";
import { useCases } from "@application/useCases";
import { Trip } from "@domain/entities/travel/TripEntities";
import { SplitDefaultRule } from "@domain/entities/travel/TripSplitEntities";
import { useQuery } from "@infrastructure/fetcher";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import invalidateTravel from "@screens/Travel/hooks/invalidateTravel";
import useTripSplit from "@screens/Travel/hooks/useTripSplit";
import { localToday } from "@screens/Travel/models/tripDates";

export interface GroupDraft {
  id?: string;
  name: string;
  travelerIds: string[];
}

export default useSplitSetupViewModel;

export type SplitSetupVM = ReturnType<typeof useSplitSetupViewModel>;

// Spec 159 FR 1 to 6, section 8 ("Web · Ativar divisão e grupos"): the default rule, the guest groups (join or separate)
// and "Turn off split". Saving turns the split on and replaces the groups in one go.
function useSplitSetupViewModel() {
  const { tripId } = useLocalSearchParams<{ tripId: string }>();
  const { closeModal } = useModalNavigation();
  const split = useTripSplit(tripId);
  const tripQuery = useQuery<Trip>({
    cacheKey: travelKeys.trip(tripId),
    fetch: async () =>
      useCases.getTripUseCase.execute({ id: tripId, today: localToday() }),
  });
  const [rule, setRule] = useState<SplitDefaultRule>("EQUAL_ALL");
  const [groups, setGroups] = useState<GroupDraft[]>([]);
  const [picked, setPicked] = useState<string[]>([]);
  const [failed, setFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  const loaded = split.data;

  useEffect(() => {
    if (!loaded) {
      return;
    }

    setRule(loaded.defaultRule ?? "EQUAL_ALL");
    setGroups(
      loaded.groups
        .filter((group) => group.key.startsWith("GROUP:"))
        .map((group) => ({
          id: group.key.slice("GROUP:".length),
          name: group.name ?? "",
          travelerIds: group.travelerIds,
        })),
    );
  }, [loaded]);

  const guests = (tripQuery.data?.travelers ?? []).filter(
    (traveler) => traveler.kind === "GUEST",
  );
  const grouped = new Set(groups.flatMap((group) => group.travelerIds));
  const free = guests.filter((guest) => !grouped.has(guest.id));

  async function write(action: () => Promise<unknown>) {
    setSaving(true);
    setFailed(false);

    try {
      await action();
      await invalidateTravel();
      closeModal();
    } catch {
      setFailed(true);
    } finally {
      setSaving(false);
    }
  }

  return {
    enabled: !!loaded?.enabled,
    failed,
    free,
    groups,
    isLoading: split.isFetching && !loaded,
    nameOf: (travelerId: string) =>
      guests.find((guest) => guest.id === travelerId)?.name ?? "",
    onClose: closeModal,
    onJoin: () => {
      if (picked.length < 2) {
        return;
      }

      setGroups((current) => [...current, { name: "", travelerIds: picked }]);
      setPicked([]);
    },
    onPick: (travelerId: string) =>
      setPicked((current) =>
        current.includes(travelerId)
          ? current.filter((id) => id !== travelerId)
          : [...current, travelerId],
      ),
    onRule: (value: string) => setRule(value as SplitDefaultRule),
    onSave: async () =>
      write(async () => {
        await useCases.setSplitSettingsUseCase.execute({
          defaultRule: rule,
          enabled: true,
          id: tripId,
        });
        await useCases.setSplitGroupsUseCase.execute({
          groups: groups.map((group) => ({
            ...(group.id ? { id: group.id } : {}),
            ...(group.name ? { name: group.name } : {}),
            travelerIds: group.travelerIds,
          })),
          id: tripId,
        });
      }),
    onSeparate: (index: number) =>
      setGroups((current) => current.filter((_, at) => at !== index)),
    onTurnOff: async () =>
      write(async () =>
        useCases.setSplitSettingsUseCase.execute({
          defaultRule: rule,
          enabled: false,
          id: tripId,
        }),
      ),
    picked,
    rule,
    saving,
  };
}
