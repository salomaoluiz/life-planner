import { useEffect, useMemo, useState } from "react";

import { investmentKeys } from "@application/queryKeys/investmentKeys";
import { useCases } from "@application/useCases";
import { MatrixGroup } from "@domain/entities/investment/MatrixEntities";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import useOwners from "@presentation/hooks/useOwners";
import useReadOnlyScope from "@screens/Financial/hooks/useReadOnlyScope";
import {
  activeOwnerIds,
  ALL_OWNERS,
  buildOwnerFilterChoices,
} from "@screens/Financial/models/ownerOptions";
import invalidateInvestments from "@screens/Investment/hooks/invalidateInvestments";
import useInvestmentOwnerFilter from "@screens/Investment/hooks/useInvestmentOwnerFilter";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";

import {
  ALL_CLASSES,
  ClassFilter,
  countsByClass,
  filterGroups,
  moveGroup,
} from "../models/matrixModel";

export type MatrixVM = ReturnType<typeof useMatrixViewModel>;

export default useMatrixViewModel;

// Spec 142 FR 24-25: the Matrix section works on ONE owner (like 139 and 141). The groups of the owner (archived
// included, filtered here) come from one call; the writes go through the group modal, the template and the copy.
function useMatrixViewModel() {
  const { openModal } = useModalNavigation();
  const [ownerSelection, setOwnerSelection] = useInvestmentOwnerFilter();
  const owners = useOwners().data;
  const active = useMemo(() => activeOwnerIds(owners ?? []), [owners]);
  const ownerFilter =
    ownerSelection === ALL_OWNERS ||
    (owners ?? []).some((owner) => owner.id === ownerSelection)
      ? ownerSelection
      : ALL_OWNERS;
  const onlyOwner = active.length === 1 ? active[0] : undefined;
  const ownerId = ownerFilter === ALL_OWNERS ? onlyOwner : ownerFilter;
  const readOnlyScope = useReadOnlyScope(owners, ownerId ?? "");
  const [classFilter, setClassFilter] = useState<ClassFilter>(ALL_CLASSES);

  const groups = useQuery<MatrixGroup[]>({
    cacheKey: investmentKeys.matrixGroups(ownerId ?? "none", true),
    enabled: !!ownerId,
    fetch: async () =>
      useCases.getInvestmentMatrixGroupsUseCase.execute({
        includeArchived: true,
        ownerId: ownerId as string,
      }),
  });
  const update = useMutation({
    cacheKey: [useCases.updateInvestmentMatrixGroupUseCase.uniqueName],
    fetch: useCases.updateInvestmentMatrixGroupUseCase.execute,
  });
  const reorder = useMutation({
    cacheKey: [useCases.reorderInvestmentMatrixGroupsUseCase.uniqueName],
    fetch: useCases.reorderInvestmentMatrixGroupsUseCase.execute,
  });

  useEffect(() => {
    if (update.status === "success") {
      void invalidateInvestments();
      update.reset();
    }
  }, [update.status]);
  useEffect(() => {
    if (reorder.status === "success") {
      void invalidateInvestments();
      reorder.reset();
    }
  }, [reorder.status]);

  const data = groups.data;
  const counts = useMemo(() => countsByClass(data ?? []), [data]);
  const visible = useMemo(
    () => filterGroups(data ?? [], classFilter),
    [data, classFilter],
  );

  return {
    classFilter,
    counts,
    data,
    groups: visible,
    hasOtherOwners: active.length > 1,
    isEmpty: !!data && counts.all === 0 && counts.archived === 0,
    isError: groups.status === "error" && !data,
    isLoading: !!ownerId && !data && groups.status !== "error",
    needsOwner: !ownerId,
    onArchive: readOnlyScope.guard((id: string) =>
      update.mutate({ archived: true, id }),
    ),
    onClassFilterChange: setClassFilter,
    onCopy: readOnlyScope.guard(() =>
      openModal("investment_matrix_copy", { ownerId }),
    ),
    onDuplicate: readOnlyScope.guard((id: string) =>
      openModal("investment_matrix_group", { duplicateOf: id, ownerId }),
    ),
    onEdit: readOnlyScope.guard((id: string) =>
      openModal("investment_matrix_group", { groupId: id, ownerId }),
    ),
    onMove: readOnlyScope.guard((id: string, direction: -1 | 1) =>
      reorder.mutate({
        ids: moveGroup(data ?? [], id, direction),
        ownerId: ownerId as string,
      }),
    ),
    onNewGroup: readOnlyScope.guard(() =>
      openModal("investment_matrix_group", { ownerId }),
    ),
    onOwnerFilterChange: setOwnerSelection,
    onReactivate: readOnlyScope.guard((id: string) =>
      update.mutate({ archived: false, id }),
    ),
    onRetry: async () => groups.refetch(),
    onTemplate: readOnlyScope.guard(() =>
      openModal("investment_matrix_template", { ownerId }),
    ),
    ownerChoices: buildOwnerFilterChoices(owners ?? []),
    ownerFilter,
    ownerId,
    readOnlyScope,
  };
}
