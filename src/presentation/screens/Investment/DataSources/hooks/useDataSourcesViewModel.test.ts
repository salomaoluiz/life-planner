import { act, renderHook } from "@tests";

import { useCases } from "@application/useCases";
import { BusinessError, QuoteRefreshTooSoon } from "@domain/entities/errors";
import {
  invalidateFetcherData,
  useMutation,
  useQuery,
} from "@infrastructure/fetcher";
import UseMutationFixture from "@infrastructure/fetcher/mocks/useMutation.fixture";
import UseQueryFixture from "@infrastructure/fetcher/mocks/useQuery.fixture";

import useDataSourcesViewModel from "./useDataSourcesViewModel";

jest.mock("@infrastructure/fetcher");
jest.mock("@application/useCases", () => ({
  useCases: {
    getInvestmentDataSourcesUseCase: {
      execute: jest.fn(),
      uniqueName: "sources",
    },
    testInvestmentDataSourceUseCase: { execute: jest.fn(), uniqueName: "test" },
  },
}));

const query = new UseQueryFixture();
const mutation = new UseMutationFixture();
const sources = {
  kinds: [
    {
      chain: ["YAHOO", "BRAPI"],
      kind: "QUOTE_INTRADAY",
      lastAnsweredAt: "2026-11-30T16:05:00.000Z",
      lastProvider: "YAHOO",
      market: "B3",
    },
    {
      chain: ["PTAX"],
      kind: "FX",
      lastAnsweredAt: null,
      lastProvider: null,
      market: "FX",
    },
  ],
  month: "2026-11",
  providers: [
    {
      calls: 900,
      jobSharePercent: 85,
      lastError: null,
      lastErrorAt: null,
      lastSuccessAt: null,
      limit: 1000,
      official: true,
      provider: "BRAPI",
      serves: [],
      status: "RESERVED",
    },
  ],
  resetsOn: "2026-12-01",
};

beforeEach(() => {
  jest.clearAllMocks();
  query.reset();
  mutation.reset();
  jest.mocked(useQuery).mockImplementation((() => query.build()) as never);
  jest
    .mocked(useMutation)
    .mockImplementation((() => mutation.build()) as never);
});

describe("useDataSourcesViewModel", () => {
  it("SHOULD read the data sources with their key through the use case", async () => {
    query.withData(sources as never);
    renderHook(() => useDataSourcesViewModel());

    const props = jest.mocked(useQuery).mock.calls[0][0];

    expect(props.cacheKey).toEqual(["investment", "data-sources"]);
    await props.fetch();
    expect(
      useCases.getInvestmentDataSourcesUseCase.execute,
    ).toHaveBeenCalledWith();
  });

  it("SHOULD build the banner, the month line AND the chain rows", () => {
    query.withData(sources as never);
    const { result } = renderHook(() => useDataSourcesViewModel());

    expect(result.current.banner).toMatchObject({ key: "reserved" });
    expect(result.current.monthLine).toContain("investment.dataSources.resets");
    expect(result.current.chainRows).toHaveLength(2);
    expect(result.current.chainRows[0].last).toContain(
      "investment.dataSources.provider.YAHOO",
    );
    expect(result.current.chainRows[1].last).toBeNull();
  });

  it("SHOULD flag loading AND an error only WHEN there is no data", () => {
    query.withStatus("pending");
    expect(
      renderHook(() => useDataSourcesViewModel()).result.current.isLoading,
    ).toBe(true);

    query.reset().withStatus("error");
    expect(
      renderHook(() => useDataSourcesViewModel()).result.current.isError,
    ).toBe(true);

    query
      .reset()
      .withStatus("error")
      .withData(sources as never);
    expect(
      renderHook(() => useDataSourcesViewModel()).result.current.isError,
    ).toBe(false);
  });

  it("SHOULD test one provider at a time", () => {
    query.withData(sources as never);
    const idleMutate = mutation.value.mutate;
    const { result } = renderHook(() => useDataSourcesViewModel());

    act(() => result.current.onTest("YAHOO"));
    act(() => result.current.onTest("BRAPI"));

    expect(idleMutate).toHaveBeenCalledTimes(1);
    expect(idleMutate).toHaveBeenCalledWith("YAHOO");
    expect(result.current.testing).toBe("YAHOO");
  });

  it("SHOULD keep the answer of the test AND reload the sources", () => {
    query.withData(sources as never);
    const { rerender, result } = renderHook(() => useDataSourcesViewModel());

    act(() => result.current.onTest("YAHOO"));
    mutation
      .reset()
      .withStatus("success")
      .withData({ error: null, latencyMs: 40, ok: true });
    rerender({});

    expect(result.current.outcomes.YAHOO).toEqual({
      kind: "answer",
      result: { error: null, latencyMs: 40, ok: true },
    });
    expect(result.current.testing).toBeNull();
    expect(invalidateFetcherData).toHaveBeenCalledWith([
      "investment",
      "data-sources",
    ]);
  });

  it("SHOULD show the remaining seconds WHEN the minute limit answers 429, AND a failure for another business error", () => {
    query.withData(sources as never);
    const { rerender, result } = renderHook(() => useDataSourcesViewModel());

    act(() => result.current.onTest("YAHOO"));
    mutation.reset().withError(new QuoteRefreshTooSoon(42));
    rerender({});
    expect(result.current.outcomes.YAHOO).toEqual({
      kind: "tooSoon",
      seconds: 42,
    });

    mutation.reset();
    act(() => result.current.onTest("BRAPI"));
    mutation.reset().withError(new BusinessError());
    rerender({});
    expect(result.current.outcomes.BRAPI).toEqual({ kind: "failed" });
  });
});
