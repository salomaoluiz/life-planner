import { useLocalSearchParams } from "expo-router";

import { act, renderHook } from "@tests";
import { modalNavigation } from "@tests/modalNavigation";

import { useMutation, useQuery } from "@infrastructure/fetcher";
import UseMutationFixture from "@infrastructure/fetcher/mocks/useMutation.fixture";
import UseQueryFixture from "@infrastructure/fetcher/mocks/useQuery.fixture";
import invalidateInvestments from "@screens/Investment/hooks/invalidateInvestments";
import { makeGroup } from "@screens/Investment/Matrix/mocks/fixtures";
import { makeDetail } from "@screens/Investment/mocks/fixtures";

import useMatrixGroupModalViewModel from "./useMatrixGroupModalViewModel";

jest.mock("expo-router", () => ({ useLocalSearchParams: jest.fn() }));
jest.mock("@infrastructure/fetcher");
jest.mock("@screens/Investment/hooks/invalidateInvestments");
jest.mock("@application/useCases", () => ({
  useCases: {
    createInvestmentMatrixGroupUseCase: {
      execute: jest.fn(),
      uniqueName: "create",
    },
    getInvestmentAssetsUseCase: { execute: jest.fn() },
    getInvestmentMatrixGroupsUseCase: { execute: jest.fn() },
    updateInvestmentMatrixGroupUseCase: {
      execute: jest.fn(),
      uniqueName: "update",
    },
  },
}));

const groups = new UseQueryFixture<unknown>();
const assets = new UseQueryFixture<unknown>();
const create = new UseMutationFixture();
const update = new UseMutationFixture();

beforeEach(() => {
  jest.clearAllMocks();
  groups.reset().withData([makeGroup()]);
  assets.reset().withData([
    { ...makeDetail(), assetClass: "BR_STOCK", ownerId: "user-id" },
    { ...makeDetail(), assetClass: "BR_REIT", ownerId: "user-id" },
  ]);
  create.reset();
  update.reset();
  jest.mocked(useLocalSearchParams).mockReturnValue({ ownerId: "user-id" });
  jest
    .mocked(useQuery)
    .mockImplementation(((props: { cacheKey: string[] }) =>
      props.cacheKey.includes("matrix-groups")
        ? groups.build()
        : assets.build()) as never);
  jest
    .mocked(useMutation)
    .mockImplementation(((props: { cacheKey: string[] }) =>
      props.cacheKey[0] === "create"
        ? create.build()
        : update.build()) as never);
});

describe("useMatrixGroupModalViewModel", () => {
  it("SHOULD create a group: classes by chip or All, weight, defaults AND questions", () => {
    const { result } = renderHook(() => useMatrixGroupModalViewModel());

    expect(result.current.isEdit).toBe(false);
    expect(result.current.canSave).toBe(false);

    act(() => result.current.onNameChange("  Brick  "));
    act(() => result.current.onClassesChange(["BR_STOCK"]));
    act(() =>
      result.current.onQuestionChange(
        result.current.questions[0]?.key as string,
        " Vacancy? ",
      ),
    );
    act(() => result.current.onDefaultChange());
    act(() => result.current.onApplyExistingChange());
    act(() => result.current.onWeightChange(3));

    expect(result.current.existingCount).toBe(1);
    expect(result.current.canSave).toBe(true);

    act(() => result.current.onSave());

    expect(create.value.mutate).toHaveBeenCalledWith({
      applyDefaultToExisting: true,
      classes: [{ assetClass: "BR_STOCK", isDefault: true }],
      kind: "WEIGHTED",
      name: "Brick",
      ownerId: "user-id",
      questions: [{ hint: null, text: "Vacancy?" }],
      weight: 3,
    });
  });

  it("SHOULD toggle All classes, clear them AND drop the weight of an eliminatory group", () => {
    const { result } = renderHook(() => useMatrixGroupModalViewModel());

    act(() => result.current.onClassesChange(["ALL"]));
    expect(result.current.classes).toHaveLength(5);
    expect(result.current.allSelected).toBe(true);

    act(() =>
      result.current.onClassesChange([
        "BR_STOCK",
        "BR_REIT",
        "FOREIGN_STOCK",
        "FIXED_INCOME",
        "PRIVATE",
      ]),
    );
    expect(result.current.classes).toEqual([]);

    act(() => result.current.onClassesChange(["BR_REIT"]));
    act(() => result.current.onKindChange("ELIMINATORY"));
    act(() => result.current.onNameChange("Gate"));
    act(() =>
      result.current.onQuestionChange(
        result.current.questions[0]?.key as string,
        "Q",
      ),
    );
    act(() => result.current.onSave());

    expect(create.value.mutate).toHaveBeenCalledWith(
      expect.objectContaining({ kind: "ELIMINATORY", weight: null }),
    );
  });

  it("SHOULD edit: load the group, keep the question ids, warn about removed classes AND save an update", () => {
    jest
      .mocked(useLocalSearchParams)
      .mockReturnValue({ groupId: "group-1", ownerId: "user-id" });

    const { result } = renderHook(() => useMatrixGroupModalViewModel());

    expect(result.current.isEdit).toBe(true);
    expect(result.current.name).toBe("Fundamental analysis");
    expect(result.current.markDefault).toBe(true);
    expect(result.current.weight).toBe(2);
    expect(result.current.questions.map((question) => question.id)).toEqual([
      "question-1",
      "question-2",
    ]);

    act(() => result.current.onClassesChange(["BR_REIT"]));
    expect(result.current.removesFromAssets).toBe(3);

    act(() => result.current.onSave());

    expect(update.value.mutate).toHaveBeenCalledWith(
      expect.objectContaining({
        applyDefaultToExisting: false,
        id: "group-1",
        questions: [
          { hint: null, id: "question-1", text: "Profit every year?" },
          { hint: "5 years", id: "question-2", text: "Low debt?" },
        ],
      }),
    );
  });

  it("SHOULD duplicate a group as a new one with the copy suffix AND no question ids", () => {
    jest
      .mocked(useLocalSearchParams)
      .mockReturnValue({ duplicateOf: "group-1", ownerId: "user-id" });

    const { result } = renderHook(() => useMatrixGroupModalViewModel());

    expect(result.current.isEdit).toBe(false);
    expect(result.current.name).toBe(
      "Fundamental analysis investment.matrix.copySuffix",
    );
    expect(
      result.current.questions.every((question) => question.id === undefined),
    ).toBe(true);
  });

  it("SHOULD add, move AND remove questions within the limits", () => {
    const { result } = renderHook(() => useMatrixGroupModalViewModel());

    act(() => result.current.onAddQuestion());
    expect(result.current.questions).toHaveLength(2);

    const [first, second] = result.current.questions;

    act(() => result.current.onQuestionChange(first?.key as string, "A"));
    act(() => result.current.onQuestionChange(second?.key as string, "B"));
    act(() => result.current.onMoveQuestion(second?.key as string, -1));
    expect(result.current.questions.map((question) => question.text)).toEqual([
      "B",
      "A",
    ]);
    act(() => result.current.onMoveQuestion(second?.key as string, 1));
    act(() => result.current.onMoveQuestion(second?.key as string, 1));
    expect(result.current.questions.map((question) => question.text)).toEqual([
      "A",
      "B",
    ]);

    act(() => result.current.onRemoveQuestion(first?.key as string));
    act(() => result.current.onRemoveQuestion(second?.key as string));
    expect(result.current.questions).toHaveLength(1);

    for (let index = 0; index < 45; index += 1) {
      act(() => result.current.onAddQuestion());
    }
    expect(result.current.questions).toHaveLength(40);
  });

  it("SHOULD refresh AND close after a successful write AND ignore a save that is not allowed", () => {
    const { rerender, result } = renderHook(() =>
      useMatrixGroupModalViewModel(),
    );

    act(() => result.current.onSave());
    expect(create.value.mutate).not.toHaveBeenCalled();

    create.value.status = "success";
    rerender({});

    expect(invalidateInvestments).toHaveBeenCalled();
    expect(modalNavigation.closeModal).toHaveBeenCalled();
  });
});
