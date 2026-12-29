import { useIsFocused } from "@react-navigation/native";
import { router } from "expo-router";
import { useEffect, useMemo, useState } from "react";

import { useUser } from "@application/providers/user";
import { routineKeys } from "@application/queryKeys/routineKeys";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import { mondayOf } from "@domain/services/routine/routineSchedule";
import { refetchStaleFetcherData } from "@infrastructure/fetcher";
import useOwners from "@presentation/hooks/useOwners";
import { useLocaleTag, useTranslation } from "@presentation/i18n";
import useRoutineBalance from "@screens/Routine/hooks/useRoutineBalance";
import { localToday } from "@screens/Routine/models/dates";
import routineTestIds from "@screens/Routine/testIds";

import { toBalanceUI } from "../models/BalanceUIModel";
import { canShift, shiftWeek, weekLabel, weekOf } from "../models/balanceWeek";
import useApplySuggestion from "./useApplySuggestion";
import useBalanceUiState from "./useBalanceUiState";

export type BalanceVM = ReturnType<typeof useBalanceViewModel>;

export interface FamilyChip {
  archived: boolean;
  id: string;
  label: string;
  testID: string;
  value: string;
}

export default useBalanceViewModel;

// Spec 176 FR 13: the Split screen. One family and one Monday-Sunday week per read; the apply/undo toast and the
// remembered family chip are the only local state.
function useBalanceViewModel() {
  const isFocused = useIsFocused();
  const { t } = useTranslation();
  const languageTag = useLocaleTag();
  const meId = useUser().data?.profile?.id ?? "";
  const owners = useOwners().data;
  const uiState = useBalanceUiState(meId);
  const today = localToday();
  const currentWeek = mondayOf(today);
  const [week, setWeek] = useState(currentWeek);
  const [selectedMember, setSelectedMember] = useState<string>();
  const [sheetMember, setSheetMember] = useState<string>();

  // Non-archived families first (by name), archived last with the read-only badge.
  const families: FamilyChip[] = (owners ?? [])
    .filter((owner) => owner.type === OwnerType.FAMILY)
    .sort(
      (a, b) =>
        Number(a.archived) - Number(b.archived) || a.name.localeCompare(b.name),
    )
    .map((owner) => ({
      archived: owner.archived,
      id: owner.id,
      label: owner.name,
      testID: routineTestIds.balance.family(owner.id),
      value: owner.id,
    }));
  // The remembered family wins when it still exists; an archived one is never the default while another exists.
  const familyId =
    families.find((family) => family.id === uiState.familyId)?.id ??
    families.find((family) => !family.archived)?.id ??
    families[0]?.id;
  const query = useRoutineBalance(familyId, week);
  const balance = query.data;
  const apply = useApplySuggestion();
  const ui = useMemo(
    () =>
      balance ? toBalanceUI(balance, { languageTag, meId, t }) : undefined,
    [balance, languageTag, meId, t],
  );
  // The viewer first (the API orders the members that way); the table shows one person at a time.
  const memberId =
    ui?.people.find((person) => person.id === selectedMember)?.id ??
    ui?.people.find((person) => person.isMe)?.id ??
    ui?.people[0]?.id;
  const range = weekOf(week);

  // Refetch what went stale while another screen was in front.
  useEffect(() => {
    if (isFocused) {
      refetchStaleFetcherData([routineKeys.all()]);
    }
  }, [isFocused]);

  return {
    apply: apply.apply,
    applying: apply.busy,
    canNext: canShift(week, today, 1),
    canPrev: canShift(week, today, -1),
    dismissToast: apply.dismissToast,
    families,
    familyId,
    isCurrentWeek: week === currentWeek,
    isError: !!query.error && !balance,
    isLoading: owners === undefined || (query.isFetching && !balance),
    memberId,
    onCurrentWeek: () => setWeek(currentWeek),
    onEmptyLink: () => router.push("/routines" as never),
    onNextWeek: () => setWeek(shiftWeek(week, 1)),
    onPrevWeek: () => setWeek(shiftWeek(week, -1)),
    onSelectFamily: (id: string) => {
      uiState.setFamilyId(id);
      setSelectedMember(undefined);
    },
    onSelectMember: (id: string) => {
      setSelectedMember(id);
      setSheetMember(id);
    },
    onSheetClose: () => setSheetMember(undefined),
    retry: () => void query.refetch(),
    sheetMemberId: sheetMember,
    toast: apply.toast,
    ui,
    weekLabel: weekLabel(range, languageTag, t),
  };
}
