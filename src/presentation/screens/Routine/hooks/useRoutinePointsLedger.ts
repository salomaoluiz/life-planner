import { useEffect, useState } from "react";

import { routineKeys } from "@application/queryKeys/routineKeys";
import { useCases } from "@application/useCases";
import {
  RoutinePointsLedgerItem,
  RoutinePointsLedgerPage,
} from "@domain/entities/routine/RoutinePointsEntities";
import { useQuery } from "@infrastructure/fetcher";

// Spec 189 FR 21: the viewer's own ledger of one month, newest first, in pages of 50. The first page is a query (the
// summary comes with it); "Load more" reads the next cursor and appends.
function useRoutinePointsLedger(familyId: string | undefined, month: string) {
  const first = useQuery<RoutinePointsLedgerPage>({
    cacheKey: routineKeys.pointsLedger(familyId ?? "none", month),
    enabled: !!familyId,
    fetch: async () =>
      useCases.getRoutinePointsLedgerUseCase.execute({
        familyId: familyId as string,
        month,
      }),
  });
  const [more, setMore] = useState<{
    cursor?: string;
    items: RoutinePointsLedgerItem[];
  }>({ items: [] });
  const [loadingMore, setLoadingMore] = useState(false);

  // A new first page (another month, a write) replaces whatever was appended.
  useEffect(() => {
    setMore({ items: [] });
  }, [first.data, familyId, month]);

  const cursor = more.items.length > 0 ? more.cursor : first.data?.nextCursor;

  async function loadMore() {
    if (!familyId || !cursor || loadingMore) {
      return;
    }

    setLoadingMore(true);

    try {
      const page = await useCases.getRoutinePointsLedgerUseCase.execute({
        cursor,
        familyId,
        month,
      });

      setMore((current) => ({
        cursor: page.nextCursor,
        items: [...current.items, ...page.items],
      }));
    } finally {
      setLoadingMore(false);
    }
  }

  return {
    hasMore: !!cursor,
    isError: !!first.error && !first.data,
    isLoading: !first.data && !first.error,
    items: [...(first.data?.items ?? []), ...more.items],
    loadingMore,
    loadMore,
    retry: () => void first.refetch(),
    summary: first.data?.summary,
  };
}

export default useRoutinePointsLedger;
