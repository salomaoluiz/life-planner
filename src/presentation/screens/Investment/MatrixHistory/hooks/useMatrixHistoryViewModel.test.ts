import { router, useLocalSearchParams } from "expo-router";

import { act, renderHook } from "@tests";

import { useQuery } from "@infrastructure/fetcher";
import UseQueryFixture from "@infrastructure/fetcher/mocks/useQuery.fixture";
import {
  makeAnalysis,
  makeHistory,
} from "@screens/Investment/Matrix/mocks/fixtures";

import useMatrixHistoryViewModel from "./useMatrixHistoryViewModel";

jest.mock("expo-router", () => ({
  router: { replace: jest.fn() },
  useLocalSearchParams: jest.fn(),
}));
jest.mock("@infrastructure/fetcher");
jest.mock("@application/useCases", () => ({
  useCases: {
    getInvestmentAssetAnalysisHistoryUseCase: { execute: jest.fn() },
    getInvestmentAssetAnalysisUseCase: { execute: jest.fn() },
  },
}));

const history = new UseQueryFixture<unknown>();
const analysis = new UseQueryFixture<unknown>();

beforeEach(() => {
  jest.clearAllMocks();
  history.reset().withData(makeHistory());
  analysis.reset().withData(makeAnalysis());
  jest.mocked(useLocalSearchParams).mockReturnValue({ id: "asset-1" });
  jest
    .mocked(useQuery)
    .mockImplementation(((props: { cacheKey: string[] }) =>
      props.cacheKey[1] === "asset-analysis-history"
        ? history.build()
        : analysis.build()) as never);
});

describe("useMatrixHistoryViewModel", () => {
  it("SHOULD expose the columns, the rows, the groups AND the paging flags", () => {
    const { result } = renderHook(() => useMatrixHistoryViewModel());

    expect(result.current.columns).toHaveLength(2);
    expect(result.current.rows).toHaveLength(2);
    expect(result.current.totalReviews).toBe(7);
    expect(result.current.groups).toHaveLength(1);
    expect(result.current.hasOlder).toBe(true);
    expect(result.current.hasNewer).toBe(false);
    expect(result.current.isLoading).toBe(false);
    expect(result.current.isError).toBe(false);
  });

  it("SHOULD go to the older page by cursor AND back to the newer one", () => {
    const { result } = renderHook(() => useMatrixHistoryViewModel());

    act(() => result.current.onOlder());
    expect(result.current.hasNewer).toBe(true);
    act(() => result.current.onNewer());
    expect(result.current.hasNewer).toBe(false);
    act(() => result.current.onNewer());
    expect(result.current.hasNewer).toBe(false);

    history.reset().withData(makeHistory({ nextCursor: null }));
    const none = renderHook(() => useMatrixHistoryViewModel());

    act(() => none.result.current.onOlder());
    expect(none.result.current.hasNewer).toBe(false);
  });

  it("SHOULD toggle Only changed AND the group filter, restarting from the first page, AND move between reviews", () => {
    const { result } = renderHook(() => useMatrixHistoryViewModel());

    act(() => result.current.onOlder());
    act(() => result.current.onChangedOnly());
    expect(result.current.changedOnly).toBe(true);
    expect(result.current.hasNewer).toBe(false);

    act(() => result.current.onGroupChange("group-1"));
    expect(result.current.groupId).toBe("group-1");
    act(() => result.current.onGroupChange("ALL"));
    expect(result.current.groupId).toBeUndefined();

    act(() => result.current.onIndexChange(1));
    expect(result.current.index).toBe(1);
  });

  it("SHOULD go back to the asset, retry, AND flag loading AND error", () => {
    const { result } = renderHook(() => useMatrixHistoryViewModel());

    result.current.onBack();
    expect(router.replace).toHaveBeenCalledWith("/investments/asset/asset-1");

    history.reset();
    expect(
      renderHook(() => useMatrixHistoryViewModel()).result.current.isLoading,
    ).toBe(true);

    history.reset().withStatus("error");
    expect(
      renderHook(() => useMatrixHistoryViewModel()).result.current.isError,
    ).toBe(true);
  });
});
