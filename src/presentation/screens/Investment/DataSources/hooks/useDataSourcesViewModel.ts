import { useEffect, useState } from "react";

import { investmentKeys } from "@application/queryKeys/investmentKeys";
import { useCases } from "@application/useCases";
import { BusinessError, QuoteRefreshTooSoon } from "@domain/entities/errors";
import {
  InvestmentDataSources,
  InvestmentDataSourceTest,
} from "@domain/entities/investment/InvestmentEntities";
import {
  invalidateFetcherData,
  useMutation,
  useQuery,
} from "@infrastructure/fetcher";
import { useLocaleTag, useTranslation } from "@presentation/i18n";
import { TranslationKeys } from "@presentation/i18n/types";

import {
  bannerOf,
  chainKey,
  formatShortDay,
  monthTitle,
  whenText,
} from "../models/dataSourcesModel";

export type DataSourcesVM = ReturnType<typeof useDataSourcesViewModel>;

export type TestOutcome =
  | { kind: "answer"; result: InvestmentDataSourceTest }
  | { kind: "failed" }
  | { kind: "tooSoon"; seconds: number };

export default useDataSourcesViewModel;

// Spec 132 FR 18-19: the providers with their quota, what comes from where and "Test now" (1 per user per minute).
function useDataSourcesViewModel() {
  const { t } = useTranslation();
  const localeTag = useLocaleTag();
  const query = useQuery<InvestmentDataSources>({
    cacheKey: investmentKeys.dataSources(),
    fetch: async () => useCases.getInvestmentDataSourcesUseCase.execute(),
  });
  const [testing, setTesting] = useState<null | string>(null);
  const [outcomes, setOutcomes] = useState<Record<string, TestOutcome>>({});
  const test = useMutation<string, InvestmentDataSourceTest>({
    cacheKey: [useCases.testInvestmentDataSourceUseCase.uniqueName],
    fetch: useCases.testInvestmentDataSourceUseCase.execute,
  });
  const { data: testData, error: testError, reset, status } = test;

  useEffect(() => {
    if (status === "success" && testing && testData) {
      setOutcomes((current) => ({
        ...current,
        [testing]: { kind: "answer", result: testData },
      }));
      setTesting(null);
      reset();
      void invalidateFetcherData(investmentKeys.dataSources());
    }
  }, [status, testData, testing, reset]);

  useEffect(() => {
    if (!testError || !testing) {
      return;
    }

    const outcome: TestOutcome =
      testError instanceof QuoteRefreshTooSoon
        ? { kind: "tooSoon", seconds: testError.retryAfterSeconds }
        : { kind: "failed" };

    if (testError instanceof BusinessError) {
      setOutcomes((current) => ({ ...current, [testing]: outcome }));
      setTesting(null);
      reset();
    }
  }, [testError, testing, reset]);

  const data = query.data;
  const now = new Date();
  function providerName(provider: string): string {
    return t(`investment.dataSources.provider.${provider}` as TranslationKeys);
  }

  return {
    banner: data ? bannerOf(data, localeTag, providerName) : null,
    chainRows: (data?.kinds ?? []).map((kind) => ({
      key: `${kind.kind}_${kind.market}`,
      label: t(chainKey(kind)),
      last: kind.lastProvider
        ? `${providerName(kind.lastProvider)} · ${whenText(kind.lastAnsweredAt, now, localeTag) ?? ""}`
        : null,
      order: kind.chain.map((provider) => providerName(provider)).join(" → "),
    })),
    data,
    isError: query.status === "error" && !data,
    isLoading: query.status === "pending" && !data,
    monthLine: data
      ? `${monthTitle(data.month, localeTag)} · ${t("investment.dataSources.resets", { date: formatShortDay(data.resetsOn, localeTag) })}`
      : "",
    now,
    onRetry: async () => query.refetch(),
    onTest(provider: string) {
      if (testing === null) {
        setTesting(provider);
        test.mutate(provider);
      }
    },
    outcomes,
    providerName,
    testing,
  };
}
