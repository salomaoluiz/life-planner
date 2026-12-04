import { useLocalSearchParams } from "expo-router";

import { act, renderHook } from "@tests";
import { modalNavigation } from "@tests/modalNavigation";

import OwnerDTO from "@application/dto/user/OwnerDTO";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import UseMutationFixture from "@infrastructure/fetcher/mocks/useMutation.fixture";
import UseQueryFixture from "@infrastructure/fetcher/mocks/useQuery.fixture";
import useOwners from "@presentation/hooks/useOwners";
import { useLocaleTag } from "@presentation/i18n";
import invalidateInvestments from "@screens/Investment/hooks/invalidateInvestments";
import { makeGroup } from "@screens/Investment/Matrix/mocks/fixtures";

import useMatrixCopyModalViewModel from "./useMatrixCopyModalViewModel";

jest.mock("expo-router", () => ({ useLocalSearchParams: jest.fn() }));
jest.mock("@infrastructure/fetcher");
jest.mock("@presentation/hooks/useOwners");
jest.mock("@presentation/i18n", () => ({ useLocaleTag: jest.fn() }));
jest.mock("@screens/Investment/hooks/invalidateInvestments");
jest.mock("@application/useCases", () => ({
  useCases: {
    copyInvestmentMatrixGroupsUseCase: {
      execute: jest.fn(),
      uniqueName: "copy",
    },
    getInvestmentMatrixGroupsUseCase: { execute: jest.fn() },
  },
}));

const personal = new OwnerDTO({
  id: "user-id",
  name: "Alice",
  type: OwnerType.USER,
});
const family = new OwnerDTO({
  id: "family-1",
  name: "Family",
  type: OwnerType.FAMILY,
});
const groups = new UseQueryFixture<unknown>();
const save = new UseMutationFixture();

beforeEach(() => {
  jest.clearAllMocks();
  groups.reset().withData([makeGroup({ id: "a" }), makeGroup({ id: "b" })]);
  save.reset();
  jest.mocked(useLocalSearchParams).mockReturnValue({ ownerId: "user-id" });
  jest.mocked(useLocaleTag).mockReturnValue("pt-BR");
  jest.mocked(useOwners).mockReturnValue({ data: [personal, family] } as never);
  jest.mocked(useQuery).mockImplementation((() => groups.build()) as never);
  jest.mocked(useMutation).mockImplementation((() => save.build()) as never);
});

describe("useMatrixCopyModalViewModel", () => {
  it("SHOULD offer the other owners, choose every group at first AND copy the chosen ones", () => {
    const { result } = renderHook(() => useMatrixCopyModalViewModel());

    expect(result.current.sourceChoices.map((choice) => choice.value)).toEqual([
      "family-1",
    ]);
    expect(result.current.sourceId).toBe("family-1");
    expect(result.current.chosenIds).toEqual(["a", "b"]);

    act(() => result.current.onToggle("b"));
    act(() => result.current.onApplyExistingChange());
    act(() => result.current.onSave());

    expect(save.value.mutate).toHaveBeenCalledWith({
      applyDefaultsToExisting: true,
      fromOwnerId: "family-1",
      groupIds: ["a"],
      locale: "pt-BR",
      toOwnerId: "user-id",
    });

    act(() => result.current.onToggle("b"));
    expect(result.current.chosenIds).toEqual(["a", "b"]);
  });

  it("SHOULD reset the choice WHEN the source changes, block an empty copy AND close after success", () => {
    jest.mocked(useLocaleTag).mockReturnValue("en-US");

    const { rerender, result } = renderHook(() =>
      useMatrixCopyModalViewModel(),
    );

    act(() => result.current.onToggle("a"));
    act(() => result.current.onSourceChange("family-1"));
    expect(result.current.chosenIds).toEqual(["a", "b"]);

    act(() => result.current.onToggle("a"));
    act(() => result.current.onToggle("b"));
    expect(result.current.canSave).toBe(false);

    save.value.status = "success";
    rerender({});

    expect(invalidateInvestments).toHaveBeenCalled();
    expect(modalNavigation.closeModal).toHaveBeenCalled();
  });
});
