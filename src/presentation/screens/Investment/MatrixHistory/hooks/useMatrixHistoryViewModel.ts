import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";

import { investmentKeys } from "@application/queryKeys/investmentKeys";
import { useCases } from "@application/useCases";
import {
  MatrixAnalysis,
  MatrixHistory,
} from "@domain/entities/investment/MatrixEntities";
import { useQuery } from "@infrastructure/fetcher";

export type MatrixHistoryVM = ReturnType<typeof useMatrixHistoryViewModel>;

export default useMatrixHistoryViewModel;

// Spec 142 FR 20-21, 28: five reviews per page (newest first), "Only changed" and a group filter. Pages are keyset
// cursors kept as a stack, so "Newer" goes back one page. On a phone one review shows at a time ("Review 3 of 9").
function useMatrixHistoryViewModel() {
  const params = useLocalSearchParams<{ id: string }>();
  const [cursors, setCursors] = useState<(string | undefined)[]>([undefined]);
  const [changedOnly, setChangedOnly] = useState(false);
  const [groupId, setGroupId] = useState<string>();
  const [index, setIndex] = useState(0);
  const cursor = cursors[cursors.length - 1];

  const history = useQuery<MatrixHistory>({
    cacheKey: investmentKeys.assetAnalysisHistory(
      params.id,
      `${cursor ?? "first"}|${changedOnly}|${groupId ?? "all"}`,
    ),
    fetch: async () =>
      useCases.getInvestmentAssetAnalysisHistoryUseCase.execute({
        assetId: params.id,
        changedOnly,
        cursor,
        groupId,
      }),
    keepPreviousData: true,
  });
  const analysis = useQuery<MatrixAnalysis>({
    cacheKey: investmentKeys.assetAnalysis(params.id),
    fetch: async () =>
      useCases.getInvestmentAssetAnalysisUseCase.execute(params.id),
  });

  const data = history.data;

  useEffect(() => {
    setIndex(0);
  }, [data]);

  function reset() {
    setCursors([undefined]);
    setIndex(0);
  }

  return {
    changedOnly,
    columns: data?.columns ?? [],
    data,
    groupId,
    groups: analysis.data?.groups ?? [],
    hasNewer: cursors.length > 1,
    hasOlder: !!data?.nextCursor,
    index,
    isError: history.status === "error" && !data,
    isLoading: !data && history.status !== "error",
    onBack: () => router.replace(`/investments/asset/${params.id}` as never),
    onChangedOnly: () => {
      setChangedOnly((current) => !current);
      reset();
    },
    onGroupChange: (value: string) => {
      setGroupId(value === "ALL" ? undefined : value);
      reset();
    },
    onIndexChange: (next: number) => setIndex(next),
    onNewer: () =>
      setCursors((current) =>
        current.length > 1 ? current.slice(0, -1) : current,
      ),
    onOlder: () => {
      if (data?.nextCursor) {
        setCursors((current) => [...current, data.nextCursor as string]);
      }
    },
    onRetry: async () => history.refetch(),
    rows: data?.rows ?? [],
    totalReviews: data?.totalReviews ?? 0,
  };
}
