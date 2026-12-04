import { useLocalSearchParams } from "expo-router";

import { act, renderHook } from "@tests";
import { modalNavigation } from "@tests/modalNavigation";

import { useMutation, useQuery } from "@infrastructure/fetcher";
import UseMutationFixture from "@infrastructure/fetcher/mocks/useMutation.fixture";
import UseQueryFixture from "@infrastructure/fetcher/mocks/useQuery.fixture";
import { useLocaleTag } from "@presentation/i18n";
import invalidateInvestments from "@screens/Investment/hooks/invalidateInvestments";

import useMatrixTemplateModalViewModel from "./useMatrixTemplateModalViewModel";

jest.mock("expo-router", () => ({ useLocalSearchParams: jest.fn() }));
jest.mock("@infrastructure/fetcher");
jest.mock("@presentation/i18n", () => ({ useLocaleTag: jest.fn() }));
jest.mock("@screens/Investment/hooks/invalidateInvestments");
jest.mock("@application/useCases", () => ({
  useCases: {
    getInvestmentMatrixTemplateUseCase: { execute: jest.fn() },
    importInvestmentMatrixTemplateUseCase: {
      execute: jest.fn(),
      uniqueName: "import",
    },
  },
}));

const template = new UseQueryFixture<unknown>();
const save = new UseMutationFixture();
function group(key: string, questions: number) {
  return {
    classes: [],
    key,
    kind: "WEIGHTED",
    name: key,
    questions: Array.from({ length: questions }, () => ({
      hint: null,
      text: "Q",
    })),
    weight: 1,
  };
}

beforeEach(() => {
  jest.clearAllMocks();
  template
    .reset()
    .withData([group("A", 3), group("B", 2)])
    .withStatus("success");
  save.reset();
  jest.mocked(useLocalSearchParams).mockReturnValue({ ownerId: "user-id" });
  jest.mocked(useLocaleTag).mockReturnValue("pt-BR");
  jest.mocked(useQuery).mockImplementation((() => template.build()) as never);
  jest.mocked(useMutation).mockImplementation((() => save.build()) as never);
});

describe("useMatrixTemplateModalViewModel", () => {
  it("SHOULD choose every group at first, count them AND import in the locale", () => {
    const { result } = renderHook(() => useMatrixTemplateModalViewModel());

    expect(result.current.keys).toEqual(["A", "B"]);
    expect(result.current.selectedCount).toBe(2);
    expect(result.current.questionCount).toBe(5);
    expect(result.current.applyExisting).toBe(true);

    act(() => result.current.onToggle("B"));
    expect(result.current.questionCount).toBe(3);
    act(() => result.current.onApplyExistingChange());
    act(() => result.current.onSave());

    expect(save.value.mutate).toHaveBeenCalledWith({
      applyDefaultsToExisting: false,
      keys: ["A"],
      locale: "pt-BR",
      ownerId: "user-id",
    });

    act(() => result.current.onToggle("B"));
    expect(result.current.keys).toEqual(["A", "B"]);
  });

  it("SHOULD use en-US for another language, block saving with nothing chosen AND close after success", () => {
    jest.mocked(useLocaleTag).mockReturnValue("en-US");

    const { rerender, result } = renderHook(() =>
      useMatrixTemplateModalViewModel(),
    );

    act(() => result.current.onToggle("A"));
    act(() => result.current.onToggle("B"));
    expect(result.current.canSave).toBe(false);

    save.value.status = "success";
    rerender({});

    expect(invalidateInvestments).toHaveBeenCalled();
    expect(modalNavigation.closeModal).toHaveBeenCalled();
  });

  it("SHOULD be loading until the template arrives", () => {
    template.reset();

    expect(
      renderHook(() => useMatrixTemplateModalViewModel()).result.current
        .isLoading,
    ).toBe(true);
  });
});
