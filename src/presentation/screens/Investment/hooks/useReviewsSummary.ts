import { useMemo } from "react";

import { investmentKeys } from "@application/queryKeys/investmentKeys";
import { useCases } from "@application/useCases";
import { InvestmentReviewsSummary } from "@domain/entities/investment/ReviewEntities";
import { useQuery } from "@infrastructure/fetcher";

// Spec 141 FR 22-23, 25: the counts and the due assets of the selected owner (no owner = every readable one). It is a
// secondary block of other screens, so a failure answers `null` instead of breaking them.
function useReviewsSummary(ownerId?: string) {
  const summary = useQuery<InvestmentReviewsSummary | null>({
    cacheKey: investmentKeys.reviewsSummary(ownerId ?? "all"),
    fetch: async () => {
      try {
        return await useCases.getInvestmentReviewsSummaryUseCase.execute({
          ownerId,
        });
      } catch {
        return null;
      }
    },
  });

  return useMemo(
    () => ({
      dueIds: new Set(summary.data?.dueAssetIds ?? []),
      summary: summary.data?.enabled ? summary.data : undefined,
    }),
    [summary.data],
  );
}

export default useReviewsSummary;
