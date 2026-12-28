import { invalidateFetcherData } from "@infrastructure/fetcher";

import invalidateRoutines from "./invalidateRoutines";

jest.mock("@application/useCases", () => ({
  useCases: {
    getShoppingListsUseCase: {
      uniqueName: "stock.get_shopping_lists_use_case",
    },
    getShoppingListUseCase: { uniqueName: "stock.get_shopping_list_use_case" },
    getStockItemsUseCase: { uniqueName: "stock.get_stock_items_use_case" },
    getStockItemUseCase: { uniqueName: "stock.get_stock_item_use_case" },
    getStockMovementsUseCase: {
      uniqueName: "stock.get_stock_movements_use_case",
    },
  },
}));
jest.mock("@infrastructure/fetcher", () => ({
  invalidateFetcherData: jest.fn().mockResolvedValue(undefined),
}));

beforeEach(() => jest.clearAllMocks());

it("SHOULD invalidate everything under the routines root AND the rooms and maintenance root (spec 185)", async () => {
  await invalidateRoutines();

  expect(invalidateFetcherData).toHaveBeenCalledWith(["routines"]);
  expect(invalidateFetcherData).toHaveBeenCalledWith(["routineRooms"]);
  expect(invalidateFetcherData).toHaveBeenCalledTimes(2);
});

it("SHOULD also invalidate the stock reads of a write that moves the stock (spec 186)", async () => {
  jest.mocked(invalidateFetcherData).mockClear();

  await invalidateRoutines({ stock: true });

  const names = jest
    .mocked(invalidateFetcherData)
    .mock.calls.map(([key]) => (key as string[])[0]);

  expect(names).toEqual(
    expect.arrayContaining([
      "routines",
      "routineRooms",
      "stock.get_stock_items_use_case",
      "stock.get_stock_item_use_case",
      "stock.get_stock_movements_use_case",
      "stock.get_shopping_lists_use_case",
      "stock.get_shopping_list_use_case",
    ]),
  );
  expect(names).toHaveLength(7);
});

it("SHOULD also invalidate the finance lists WHEN the write moves a chip or a linked row (spec 187)", async () => {
  jest.mocked(invalidateFetcherData).mockClear();

  await invalidateRoutines({ finance: true });

  expect(invalidateFetcherData).toHaveBeenCalledWith(["routines"]);
  expect(invalidateFetcherData).toHaveBeenCalledWith([
    "finance",
    "transactions",
  ]);
  expect(invalidateFetcherData).toHaveBeenCalledWith([
    "finance",
    "transactionsFiltered",
  ]);
  expect(invalidateFetcherData).toHaveBeenCalledTimes(4);
});

it("SHOULD NOT touch the finance lists WHEN the write does not ask for it", async () => {
  jest.mocked(invalidateFetcherData).mockClear();

  await invalidateRoutines({ stock: true });

  expect(invalidateFetcherData).not.toHaveBeenCalledWith([
    "finance",
    "transactions",
  ]);
});
