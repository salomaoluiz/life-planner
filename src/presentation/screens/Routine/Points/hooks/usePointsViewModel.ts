import { useIsFocused } from "@react-navigation/native";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useMemo } from "react";

import { useUser } from "@application/providers/user";
import { routineKeys } from "@application/queryKeys/routineKeys";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import { refetchStaleFetcherData } from "@infrastructure/fetcher";
import useOwners from "@presentation/hooks/useOwners";
import { useLocaleTag, useTranslation } from "@presentation/i18n";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import useRoutinePoints from "@screens/Routine/hooks/useRoutinePoints";
import routineTestIds from "@screens/Routine/testIds";

import { toPointsUI } from "../models/PointsUIModel";
import usePointsUiState from "./usePointsUiState";
import usePointsWrites from "./usePointsWrites";

export interface PointsFamilyChip {
  archived: boolean;
  id: string;
  label: string;
  testID: string;
  value: string;
}

export type PointsVM = ReturnType<typeof usePointsViewModel>;

export default usePointsViewModel;

// Spec 189 FR 20-22: the Points section. One family per read (the chip is remembered on the device, `?family=` wins);
// `?request=` marks the request a notice opened. Modals open over the screen; the writes refresh every routine read.
function usePointsViewModel() {
  const isFocused = useIsFocused();
  const { t } = useTranslation();
  const languageTag = useLocaleTag();
  const params = useLocalSearchParams<{ family?: string; request?: string }>();
  const { openModal } = useModalNavigation();
  const meId = useUser().data?.profile?.id ?? "";
  const owners = useOwners().data;
  const uiState = usePointsUiState(meId);
  const writes = usePointsWrites();

  // Non-archived families first (by name), archived last with the read-only badge.
  const families: PointsFamilyChip[] = (owners ?? [])
    .filter((owner) => owner.type === OwnerType.FAMILY)
    .sort(
      (a, b) =>
        Number(a.archived) - Number(b.archived) || a.name.localeCompare(b.name),
    )
    .map((owner) => ({
      archived: owner.archived,
      id: owner.id,
      label: owner.name,
      testID: routineTestIds.points.family(owner.id),
      value: owner.id,
    }));
  const wanted = params.family ?? uiState.familyId;
  const familyId =
    families.find((family) => family.id === wanted)?.id ??
    families.find((family) => !family.archived)?.id ??
    families[0]?.id;
  const familyName = families.find((family) => family.id === familyId)?.label;
  const query = useRoutinePoints(familyId);
  const overview = query.data;
  const ui = useMemo(
    () => (overview ? toPointsUI(overview, t, languageTag) : undefined),
    [overview, t, languageTag],
  );

  // Refetch what went stale while another screen was in front.
  useEffect(() => {
    if (isFocused) {
      refetchStaleFetcherData([routineKeys.all()]);
    }
  }, [isFocused]);

  function open(modal: Parameters<typeof openModal>[0], extra = {}) {
    // A modal opened from a menu or a button waits one tick so the press finishes first.
    setTimeout(() => openModal(modal, { familyId, ...extra }), 0);
  }

  return {
    busy: writes.busy,
    enabled: overview?.enabled ?? false,
    errorKey: writes.errorKey,
    families,
    familyId,
    familyName: familyName ?? "",
    highlightedRequestId: params.request,
    isError: !!query.error && !overview,
    isLoading: owners === undefined || (query.isFetching && !overview),
    noFamily: owners !== undefined && families.length === 0,
    onCancelRequest: writes.cancel,
    onConfirmRequest: writes.confirm,
    onEditGoal: () => open("routines_points_goal"),
    onEditReward: (id: string) => open("routines_reward_form", { id }),
    onEmptyLink: () => router.push("/routines" as never),
    onEnable: () => familyId && writes.enable(familyId),
    onNewReward: () => open("routines_reward_form"),
    onOpenLedger: () =>
      router.push(`/routines/points/ledger?family=${familyId}` as never),
    onRedeem: (rewardId: string) => open("routines_redeem", { rewardId }),
    onRefuseRequest: writes.refuse,
    onSelectFamily: (id: string) => uiState.setFamilyId(id),
    onSettings: () => open("routines_points_settings"),
    retry: () => void query.refetch(),
    ui,
  };
}
