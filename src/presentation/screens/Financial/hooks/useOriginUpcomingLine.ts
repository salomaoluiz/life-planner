import { useMemo } from "react";

import InboxListDTO from "@application/dto/financial/InboxListDTO";
import { financeKeys } from "@application/queryKeys/financeKeys";
import { useCases } from "@application/useCases";
import { UpcomingInboxSource } from "@domain/entities/financial/FinancialInboxUpcomingEntity";
import { useQuery } from "@infrastructure/fetcher";
import useOwners from "@presentation/hooks/useOwners";
import { useLocaleTag } from "@presentation/i18n";
import originLine from "@screens/Financial/Inbox/models/originLine";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";

// Spec 172 FR 14: the "+N upcoming" line under the month item of a financing or goal detail. It reads the origins of
// the inbox list (the same cached query as the inbox screen and the Home group), and opens the "Next 12 months"
// modal on that origin.
function useOriginUpcomingLine(source: UpcomingInboxSource, originId: string) {
  const languageTag = useLocaleTag();
  const { openModal } = useModalNavigation();
  const owners = useOwners();
  const ownerIds = (owners.data ?? []).map((owner) => owner.id);
  const inbox = useQuery<InboxListDTO>({
    cacheKey: financeKeys.inbox.list(ownerIds.join(",")),
    enabled: !!owners.data && !!originId,
    fetch: async () =>
      useCases.getFinancialInboxItemsUseCase.execute({ ownerIds }),
  });
  const origin = inbox.data?.upcomingOrigins.find(
    (entry) => entry.source === source && entry.originId === originId,
  );
  const line = useMemo(
    () =>
      origin ? originLine(origin, languageTag, { showNext: false }) : null,
    [origin, languageTag],
  );

  return {
    inbox: inbox.data,
    line: line && line.count > 0 ? line : null,
    onOpen: () => openModal("inbox_upcoming", { originId, source }),
  };
}

export default useOriginUpcomingLine;
