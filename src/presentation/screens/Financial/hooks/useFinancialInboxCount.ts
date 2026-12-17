import { financeKeys } from "@application/queryKeys/financeKeys";
import { useCases } from "@application/useCases";
import { useQuery } from "@infrastructure/fetcher";
import useOwners from "@presentation/hooks/useOwners";

// Spec 165 FR 35: the open "To record" count for the menu badge. Keyed under the inbox root so a discard, restore or
// record (invalidateInbox) refreshes the badge together with the Home group and the inbox screen.
function useFinancialInboxCount() {
  const owners = useOwners();
  const ownerIds = (owners.data ?? []).map((owner) => owner.id);
  const ownersKey = ownerIds.join(",");
  const query = useQuery<number>({
    cacheKey: financeKeys.inbox.count(ownersKey),
    enabled: !!owners.data && ownerIds.length > 0,
    fetch: async () =>
      useCases.getFinancialInboxCountUseCase.execute({ ownerIds }),
  });

  return query.data ?? 0;
}

export default useFinancialInboxCount;
