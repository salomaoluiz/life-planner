import { useLocalSearchParams } from "expo-router";

import { useUser } from "@application/providers/user";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import useOwners from "@presentation/hooks/useOwners";
import { useTranslation } from "@presentation/i18n";
import usePointsLedgerModel from "@screens/Routine/Points/hooks/usePointsLedgerModel";
import { readPointsFamilyId } from "@screens/Routine/Points/hooks/usePointsUiState";

export type PointsLedgerVM = ReturnType<typeof usePointsLedgerViewModel>;

export default usePointsLedgerViewModel;

// Spec 189 FR 21 (phone): the statement opened from "View statement" or from a notice (`?family=`); the remembered
// family of the Points section otherwise.
function usePointsLedgerViewModel() {
  const { t } = useTranslation();
  const params = useLocalSearchParams<{ family?: string }>();
  const meId = useUser().data?.profile?.id ?? "";
  const owners = useOwners().data;
  const families = (owners ?? []).filter(
    (owner) => owner.type === OwnerType.FAMILY,
  );
  const wanted = params.family ?? (meId ? readPointsFamilyId(meId) : "");
  const family =
    families.find((item) => item.id === wanted) ??
    families.find((item) => !item.archived) ??
    families[0];
  const ledger = usePointsLedgerModel(family?.id);

  return {
    ...ledger,
    familyId: family?.id,
    subtitle: family
      ? t("routines.points.subtitle", { family: family.name })
      : "",
  };
}
