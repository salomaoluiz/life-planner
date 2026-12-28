import InboxUpcomingDTO from "@application/dto/financial/InboxUpcomingDTO";
import { financeKeys } from "@application/queryKeys/financeKeys";
import { useCases } from "@application/useCases";
import { useQuery } from "@infrastructure/fetcher";
import useOwners from "@presentation/hooks/useOwners";
import { useLocaleTag } from "@presentation/i18n";
import { activeOwnerIds } from "@screens/Financial/models/ownerOptions";

// Spec 172: the computed items of the next 12 months of the active owners. One query (key by owners and language)
// shared by the inbox screen (panel, header), the "Next 12 months" modal and the detail screens.
function useUpcomingInbox(options: { enabled?: boolean } = {}) {
  const languageTag = useLocaleTag();
  const owners = useOwners();
  const ownerIds = activeOwnerIds(owners.data ?? []);
  const ownersKey = ownerIds.join(",");

  const query = useQuery<InboxUpcomingDTO>({
    cacheKey: financeKeys.inbox.upcoming(ownersKey, languageTag),
    enabled: !!owners.data && options.enabled !== false,
    fetch: async () =>
      useCases.getFinancialInboxUpcomingUseCase.execute({
        locale: languageTag,
        ownerIds,
      }),
  });

  return { languageTag, owners, query };
}

export default useUpcomingInbox;
