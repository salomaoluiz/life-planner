import { useMemo } from "react";

import useOwners from "@presentation/hooks/useOwners";
import {
  activeOwnerIds,
  ALL_OWNERS,
  buildOwnerFilterChoices,
} from "@screens/Financial/models/ownerOptions";
import useInvestmentOwnerFilter from "@screens/Investment/hooks/useInvestmentOwnerFilter";

export type AllocationVM = ReturnType<typeof useAllocationViewModel>;

export default useAllocationViewModel;

// Spec 139: the owner filter of the module. One owner shows its allocation; "All" shows one allocation per active owner
// (each with its own targets, there is no consolidated target).
function useAllocationViewModel() {
  const [ownerSelection, setOwnerSelection] = useInvestmentOwnerFilter();
  const owners = useOwners().data;
  const ownerFilter =
    ownerSelection === ALL_OWNERS ||
    (owners ?? []).some((owner) => owner.id === ownerSelection)
      ? ownerSelection
      : ALL_OWNERS;
  const ownerIds = useMemo(
    () =>
      ownerFilter === ALL_OWNERS ? activeOwnerIds(owners ?? []) : [ownerFilter],
    [ownerFilter, owners],
  );

  return {
    onOwnerFilterChange: setOwnerSelection,
    ownerChoices: buildOwnerFilterChoices(owners ?? []),
    ownerFilter,
    ownerIds,
    showOwnerTitle: ownerIds.length > 1,
  };
}
