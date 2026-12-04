import { router, useLocalSearchParams } from "expo-router";

import { act, renderHook } from "@tests";
import { modalNavigation } from "@tests/modalNavigation";

import { useMutation, useQuery } from "@infrastructure/fetcher";
import UseMutationFixture from "@infrastructure/fetcher/mocks/useMutation.fixture";
import UseQueryFixture from "@infrastructure/fetcher/mocks/useQuery.fixture";
import invalidateInvestments from "@screens/Investment/hooks/invalidateInvestments";
import { makeAnalysis } from "@screens/Investment/Matrix/mocks/fixtures";

import useAssetGroupsModalViewModel from "./useAssetGroupsModalViewModel";

jest.mock("expo-router", () => ({
  router: { push: jest.fn() },
  useLocalSearchParams: jest.fn(),
}));
jest.mock("@infrastructure/fetcher");
jest.mock("@screens/Investment/hooks/invalidateInvestments");
jest.mock("@application/useCases", () => ({
  useCases: {
    getInvestmentAssetAnalysisUseCase: { execute: jest.fn() },
    setInvestmentAssetAnalysisGroupsUseCase: {
      execute: jest.fn(),
      uniqueName: "set",
    },
  },
}));

const analysis = new UseQueryFixture<unknown>();
const save = new UseMutationFixture();

beforeEach(() => {
  jest.clearAllMocks();
  analysis.reset().withData(
    makeAnalysis({
      groups: [
        { id: "g1", kind: "WEIGHTED", linked: true, name: "One", weight: 1 },
        {
          id: "g2",
          kind: "ELIMINATORY",
          linked: false,
          name: "Two",
          weight: null,
        },
      ],
    }),
  );
  save.reset();
  jest.mocked(useLocalSearchParams).mockReturnValue({ assetId: "asset-1" });
  jest.mocked(useQuery).mockImplementation((() => analysis.build()) as never);
  jest.mocked(useMutation).mockImplementation((() => save.build()) as never);
});

describe("useAssetGroupsModalViewModel", () => {
  it("SHOULD start from the linked groups, toggle AND save the chosen ones", () => {
    const { result } = renderHook(() => useAssetGroupsModalViewModel());

    expect(result.current.ids).toEqual(["g1"]);

    act(() => result.current.onToggle("g2"));
    expect(result.current.ids).toEqual(["g1", "g2"]);
    act(() => result.current.onToggle("g1"));
    act(() => result.current.onSave());

    expect(save.value.mutate).toHaveBeenCalledWith({
      assetId: "asset-1",
      groupIds: ["g2"],
    });
  });

  it("SHOULD open the matrix section AND close after a successful save", () => {
    const { rerender, result } = renderHook(() =>
      useAssetGroupsModalViewModel(),
    );

    act(() => result.current.onManage());
    expect(modalNavigation.closeModal).toHaveBeenCalled();
    expect(router.push).toHaveBeenCalledWith("/investments/matrix");

    save.value.status = "success";
    rerender({});

    expect(invalidateInvestments).toHaveBeenCalled();
  });

  it("SHOULD be loading until the analysis arrives", () => {
    analysis.reset();

    expect(
      renderHook(() => useAssetGroupsModalViewModel()).result.current.isLoading,
    ).toBe(true);
  });
});
