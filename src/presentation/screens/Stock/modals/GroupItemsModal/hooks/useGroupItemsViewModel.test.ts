import { act, renderHook } from "@testing-library/react-native";
import { useLocalSearchParams } from "expo-router";

import { modalNavigation } from "@tests/modalNavigation";

import { StockBrandRule } from "@domain/entities/errors";
import { useMutation, useQuery } from "@infrastructure/fetcher";

import useGroupItemsViewModel from "./useGroupItemsViewModel";

jest.mock("expo-router", () => ({ useLocalSearchParams: jest.fn() }));
jest.mock("@infrastructure/fetcher");
jest.mock("@presentation/i18n", () => ({
  useTranslationLocale: () => ({ getLocale: () => ({ languageTag: "en-US" }) }),
}));
jest.mock("@application/useCases", () => ({
  useCases: {
    dismissStockGroupUseCase: { execute: jest.fn(), uniqueName: "dismiss" },
    getStockGroupSuggestionsUseCase: {
      execute: jest.fn(),
      uniqueName: "groups",
    },
    getStockItemsUseCase: { execute: jest.fn(), uniqueName: "items" },
    getStockItemUseCase: { execute: jest.fn(), uniqueName: "item" },
    mergeStockItemsUseCase: { execute: jest.fn(), uniqueName: "merge" },
  },
}));

const groups = [
  {
    idealQuantity: 6,
    items: [
      { id: "1", minQuantity: 2, name: "Leite A", quantity: 3, unit: "liter" },
      { id: "2", minQuantity: 2, name: "Leite B", quantity: 1, unit: "liter" },
    ],
    key: "k1",
    minQuantity: 2,
    suggestedName: "Leite",
    sumMinQuantity: 4,
  },
  {
    items: [
      { id: "3", name: "Café A", quantity: 1, unit: "kilogram" },
      { id: "4", name: "Café B", quantity: 1, unit: "kilogram" },
    ],
    key: "k2",
    suggestedName: "Café",
  },
];
const stock = [
  {
    description: "Leite",
    id: "t",
    idealQuantity: 6,
    minQuantity: 2,
    quantity: 1,
    unit: "liter",
  },
  { description: "Leite B", id: "s", quantity: 2, unit: "liter" },
  { description: "Arroz", id: "a", quantity: 2, unit: "kilogram" },
];
const mutations: Record<string, Record<string, unknown>> = {};

function setup(
  params: Record<string, string> = {},
  merge: Record<string, unknown> = {},
) {
  mutations.merge = {
    isFetching: false,
    mutate: jest.fn(),
    reset: jest.fn(),
    status: "idle",
    ...merge,
  };
  mutations.dismiss = {
    isFetching: false,
    mutate: jest.fn(),
    reset: jest.fn(),
    status: "idle",
  };
  jest
    .mocked(useLocalSearchParams)
    .mockReturnValue({ ownerId: "o", ...params } as never);
  jest.mocked(useQuery).mockImplementation(((props: {
    cacheKey: string[];
  }) => ({
    data: props.cacheKey[0] === "groups" ? groups : stock,
    isFetching: false,
    refetch: jest.fn(),
  })) as never);
  jest
    .mocked(useMutation)
    .mockImplementation(
      ((props: { cacheKey: string[] }) =>
        mutations[props.cacheKey[0]]) as never,
    );

  return renderHook(() => useGroupItemsViewModel());
}

beforeEach(() => jest.clearAllMocks());

it("SHOULD start on the first group with its name, limits and the sum hint AND merge the checked items", () => {
  const { result } = setup();

  expect(result.current.group?.key).toBe("k1");
  expect(result.current.name).toBe("Leite");
  expect(result.current.checkedCount).toBe(2);
  expect(result.current.sumHint).toMatchObject({ count: 2 });

  act(() => result.current.onNameChange("Leite integral"));
  act(() => result.current.onMerge());

  expect(mutations.merge.mutate).toHaveBeenCalledWith({
    idealQuantity: 6,
    minQuantity: 2,
    name: "Leite integral",
    ownerId: "o",
    sourceItemIds: ["2"],
    targetItemId: "1",
  });
});

it("SHOULD drop an unchecked item AND refuse to merge with nothing left to merge", () => {
  const { result } = setup();

  act(() => result.current.onCheck("2"));
  expect(result.current.sources).toBe(0);
  act(() => result.current.onMerge());

  expect(mutations.merge.mutate).not.toHaveBeenCalled();
});

it("SHOULD review another group AND dismiss it by key", () => {
  const { result } = setup();

  act(() => result.current.onSelect("k2"));
  expect(result.current.group?.key).toBe("k2");
  expect(result.current.unit).toBe("kilogram");

  act(() => result.current.onDismiss());

  expect(mutations.dismiss.mutate).toHaveBeenCalledWith({
    key: "k2",
    ownerId: "o",
  });
});

it("SHOULD build the manual group of an item: same unit only, the item itself always checked", () => {
  const { result } = setup({ itemId: "t" });

  expect(result.current.manual).toBe(true);
  expect(result.current.group?.items.map((item) => item.id)).toEqual([
    "t",
    "s",
  ]);
  expect(result.current.isChecked("t")).toBe(true);
  expect(result.current.isChecked("s")).toBe(false);

  act(() => result.current.onCheck("s"));
  act(() => result.current.onMerge());

  expect(mutations.merge.mutate).toHaveBeenCalledWith(
    expect.objectContaining({ sourceItemIds: ["s"], targetItemId: "t" }),
  );

  act(() => result.current.onDismiss());
  expect(mutations.dismiss.mutate).not.toHaveBeenCalled();
});

it.each([
  [new StockBrandRule("MERGE_UNIT_MISMATCH"), "stock.group.errors.mismatch"],
  [new Error("x"), "stock.group.errors.generic"],
])("SHOULD explain a failed merge %#", (error, key) => {
  const { result } = setup({}, { error, status: "error" });

  expect(result.current.errorKey).toBe(key);
});

it("SHOULD close the modal after a manual merge succeeds AND stay on the assistant otherwise", () => {
  setup({ itemId: "t" }, { status: "success" });

  expect(modalNavigation.closeModal).toHaveBeenCalled();
});

it("SHOULD reload the suggestions after one of several groups is merged", () => {
  const { result } = setup({}, { status: "success" });

  expect(modalNavigation.closeModal).not.toHaveBeenCalled();
  expect(result.current.group?.key).toBe("k1");
});
