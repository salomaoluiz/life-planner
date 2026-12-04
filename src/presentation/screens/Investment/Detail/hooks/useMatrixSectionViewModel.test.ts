import { router } from "expo-router";

import { renderHook } from "@tests";
import { modalNavigation } from "@tests/modalNavigation";

import OwnerDTO from "@application/dto/user/OwnerDTO";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import { useQuery } from "@infrastructure/fetcher";
import UseQueryFixture from "@infrastructure/fetcher/mocks/useQuery.fixture";
import useOwners from "@presentation/hooks/useOwners";
import { makeAnalysis } from "@screens/Investment/Matrix/mocks/fixtures";
import { makeDetail } from "@screens/Investment/mocks/fixtures";

import useMatrixSectionViewModel from "./useMatrixSectionViewModel";

jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));
jest.mock("@presentation/hooks/useOwners");
jest.mock("@infrastructure/fetcher");
jest.mock("@application/useCases", () => ({
  useCases: { getInvestmentAssetAnalysisUseCase: { execute: jest.fn() } },
}));

const analysis = new UseQueryFixture<unknown>();

beforeEach(() => {
  jest.clearAllMocks();
  analysis.reset().withData(makeAnalysis());
  jest.mocked(useOwners).mockReturnValue({
    data: [
      new OwnerDTO({ id: "user-id", name: "Alice", type: OwnerType.USER }),
    ],
  } as never);
  jest.mocked(useQuery).mockImplementation((() => analysis.build()) as never);
});

describe("useMatrixSectionViewModel", () => {
  it("SHOULD be visible with data, know the linked groups AND open the history AND the groups", () => {
    const detail = makeDetail();
    const { result } = renderHook(() => useMatrixSectionViewModel(detail));

    expect(result.current.visible).toBe(true);
    expect(result.current.hasGroups).toBe(true);

    result.current.onOpenHistory();
    expect(router.push).toHaveBeenCalledWith(
      `/investments/asset/${detail.id}/matrix-history`,
    );
  });

  it("SHOULD be hidden WHILE loading AND WHEN there is nothing to show", () => {
    const detail = makeDetail();

    analysis.reset();
    expect(
      renderHook(() => useMatrixSectionViewModel(detail)).result.current
        .visible,
    ).toBe(false);

    analysis.reset().withData(makeAnalysis({ groups: [], latest: null }));
    const { result } = renderHook(() => useMatrixSectionViewModel(detail));

    expect(result.current.visible).toBe(false);
    expect(result.current.hasGroups).toBe(false);
    expect(modalNavigation.openModal).not.toHaveBeenCalled();
  });
});
