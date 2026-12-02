import { act, renderHook } from "@testing-library/react-native";
import { useLocalSearchParams } from "expo-router";

import { modalNavigation } from "@tests/modalNavigation";

import { StockBarcodeInUse, StockBrandRule } from "@domain/entities/errors";
import { useMutation, useQuery } from "@infrastructure/fetcher";

import useBrandFormViewModel from "./useBrandFormViewModel";

jest.mock("expo-router", () => ({ useLocalSearchParams: jest.fn() }));
jest.mock("@infrastructure/fetcher");
jest.mock("@application/useCases", () => ({
  useCases: {
    createStockBrandUseCase: { execute: jest.fn(), uniqueName: "create" },
    getStockBrandPricesUseCase: { execute: jest.fn(), uniqueName: "prices" },
    getStockItemsUseCase: { execute: jest.fn(), uniqueName: "items" },
    getStockItemUseCase: { execute: jest.fn(), uniqueName: "item" },
    updateStockBrandUseCase: { execute: jest.fn(), uniqueName: "update" },
  },
}));

const brand = {
  archived: false,
  barcodes: ["7891000100103"],
  description: "Integral",
  estimatedUnitPriceCents: 429,
  id: "b1",
  isDefault: false,
  name: "Italac",
  notes: "n",
};
const item = { brands: [brand], description: "Leite", id: "i" };
const mutations: Record<string, Record<string, unknown>> = {};

function setup(params: Record<string, string> = {}) {
  mutations.create = { isFetching: false, mutate: jest.fn(), status: "idle" };
  mutations.update = { isFetching: false, mutate: jest.fn(), status: "idle" };
  jest
    .mocked(useLocalSearchParams)
    .mockReturnValue({ itemId: "i", ownerId: "o", ...params } as never);
  jest
    .mocked(useQuery)
    .mockReturnValue({ data: item, isFetching: false } as never);
  jest
    .mocked(useMutation)
    .mockImplementation(
      ((props: { cacheKey: string[] }) =>
        mutations[props.cacheKey[0]]) as never,
    );

  return renderHook(() => useBrandFormViewModel());
}

beforeEach(() => jest.clearAllMocks());

it("SHOULD require a name before creating AND create with the cleaned code and the price in cents", () => {
  const { result } = setup();

  act(() => result.current.onSave());
  expect(mutations.create.mutate).not.toHaveBeenCalled();
  expect(result.current.nameError).toBe("stock.brandForm.nameRequired");

  act(() => result.current.setName("Piracanjuba"));
  act(() => result.current.setDescription(" 1 L "));
  act(() => result.current.setBarcode("036000291452"));
  act(() => result.current.setPrice("5,19"));
  act(() => result.current.onSave());

  expect(mutations.create.mutate).toHaveBeenCalledWith({
    barcode: "036000291452",
    description: "1 L",
    estimatedUnitPriceCents: 519,
    itemId: "i",
    name: "Piracanjuba",
    ownerId: "o",
  });
});

it("SHOULD fill the form from the brand AND send only what changed on edit (code moved, notes kept)", () => {
  const { result } = setup({ brandId: "b1" });

  expect(result.current.isEdit).toBe(true);
  expect(result.current.values).toMatchObject({
    barcode: "7891000100103",
    description: "Integral",
    name: "Italac",
    price: "4,29",
  });

  act(() => result.current.setBarcode("036000291452"));
  act(() => result.current.setDescription(""));
  act(() => result.current.onSave());

  expect(mutations.update.mutate).toHaveBeenCalledWith(
    expect.objectContaining({
      addBarcodes: ["036000291452"],
      brandId: "b1",
      description: null,
      removeBarcodes: ["7891000100103"],
    }),
  );
});

it("SHOULD prefill the code of a scan AND fill it from the scanner", () => {
  const { result } = setup({ barcode: "789" });

  expect(result.current.values.barcode).toBe("789");

  act(() => result.current.onScanOpen());
  expect(result.current.isScanning).toBe(true);
  act(() => result.current.onScanned("555"));
  expect(result.current.values.barcode).toBe("555");
  expect(result.current.isScanning).toBe(false);
  act(() => result.current.onScanOpen());
  act(() => result.current.onScanClose());
  expect(result.current.isScanning).toBe(false);
});

it("SHOULD close the modal AND refresh after a successful save", () => {
  mutations.create = {
    isFetching: false,
    mutate: jest.fn(),
    status: "success",
  };
  jest
    .mocked(useLocalSearchParams)
    .mockReturnValue({ itemId: "i", ownerId: "o" } as never);
  jest.mocked(useQuery).mockReturnValue({ data: item } as never);
  jest
    .mocked(useMutation)
    .mockImplementation(((props: { cacheKey: string[] }) =>
      props.cacheKey[0] === "create"
        ? mutations.create
        : { isFetching: false, status: "idle" }) as never);

  renderHook(() => useBrandFormViewModel());

  expect(modalNavigation.closeModal).toHaveBeenCalled();
});

it.each([
  [new StockBarcodeInUse("x", "Leite"), "stock.brandForm.inUse"],
  [new StockBrandRule("BRAND_DUPLICATE"), "stock.brandForm.duplicate"],
  [new Error("boom"), "common.errors.generic"],
])("SHOULD explain the failure %#", (error, key) => {
  mutations.create = {
    error,
    isFetching: false,
    mutate: jest.fn(),
    status: "error",
  };
  jest
    .mocked(useLocalSearchParams)
    .mockReturnValue({ itemId: "i", ownerId: "o" } as never);
  jest.mocked(useQuery).mockReturnValue({ data: item } as never);
  jest
    .mocked(useMutation)
    .mockImplementation(((props: { cacheKey: string[] }) =>
      props.cacheKey[0] === "create"
        ? mutations.create
        : { isFetching: false, status: "idle" }) as never);

  const { result } = renderHook(() => useBrandFormViewModel());

  expect(result.current.errorKey).toBe(key);
});
