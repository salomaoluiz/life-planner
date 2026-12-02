import { repositoriesMocks } from "@data/repositories/mocks/index.mocks";
import { GenericError } from "@domain/entities/errors";
import StockEntityFixture from "@domain/entities/stock/mocks/StockEntity.fixture";
import Repositories from "@domain/repositories";

import createStockBrandUseCase from "./createStockBrandUseCase";
import deleteStockBrandUseCase from "./deleteStockBrandUseCase";
import dismissStockGroupUseCase from "./dismissStockGroupUseCase";
import getStockBrandPricesUseCase from "./getStockBrandPricesUseCase";
import getStockGroupSuggestionsUseCase from "./getStockGroupSuggestionsUseCase";
import mergeStockItemsUseCase from "./mergeStockItemsUseCase";
import splitStockBrandUseCase from "./splitStockBrandUseCase";
import updateStockBrandUseCase from "./updateStockBrandUseCase";

const repository = jest.mocked(repositoriesMocks.stockRepository);
const repositories = repositoriesMocks as unknown as Repositories;
const item = new StockEntityFixture().withDefault().build();

beforeEach(() => jest.clearAllMocks());

describe.each([
  [
    "createStockBrandUseCase",
    createStockBrandUseCase,
    "createStockBrand",
    { itemId: "i", name: "Italac", ownerId: "o" },
  ],
  [
    "updateStockBrandUseCase",
    updateStockBrandUseCase,
    "updateStockBrand",
    { archived: true, brandId: "b", itemId: "i", ownerId: "o" },
  ],
  [
    "deleteStockBrandUseCase",
    deleteStockBrandUseCase,
    "deleteStockBrand",
    { brandId: "b", itemId: "i", ownerId: "o" },
  ],
  [
    "mergeStockItemsUseCase",
    mergeStockItemsUseCase,
    "mergeStockItems",
    { ownerId: "o", sourceItemIds: ["s"], targetItemId: "t" },
  ],
] as const)("%s", (_name, factory, method, params) => {
  it("SHOULD call the repository AND return the item as a DTO", async () => {
    (repository[method] as jest.Mock).mockResolvedValue(item);

    const result = await factory(repositories).execute(params as never);

    expect(repository[method]).toHaveBeenCalledWith(params);
    expect((result as { id: string }).id).toBe(item.id);
  });

  it("SHOULD add the use case to the context of a domain error AND re-throw it", async () => {
    const error = new GenericError();

    (repository[method] as jest.Mock).mockRejectedValue(error);

    await expect(factory(repositories).execute(params as never)).rejects.toBe(
      error,
    );
    expect(error.context).toMatchObject({ useCase: expect.any(String) });
  });
});

describe("splitStockBrandUseCase", () => {
  it("SHOULD return both items as DTOs", async () => {
    repository.splitStockBrand.mockResolvedValue({
      created: item,
      source: item,
    });

    const result = await splitStockBrandUseCase(repositories).execute({
      brandId: "b",
      itemId: "i",
      ownerId: "o",
    });

    expect(result.created.id).toBe(item.id);
    expect(result.source.id).toBe(item.id);
  });
});

describe("prices and groups", () => {
  it("SHOULD read the prices of an item", async () => {
    repository.getStockBrandPrices.mockResolvedValue([]);

    expect(
      await getStockBrandPricesUseCase(repositories).execute({ itemId: "i" }),
    ).toEqual([]);
    expect(repository.getStockBrandPrices).toHaveBeenCalledWith("i");
  });

  it("SHOULD read the group suggestions of an owner AND dismiss one by key", async () => {
    repository.getStockGroupSuggestions.mockResolvedValue([]);

    await getStockGroupSuggestionsUseCase(repositories).execute({
      ownerId: "o",
    });
    await dismissStockGroupUseCase(repositories).execute({
      key: "k",
      ownerId: "o",
    });

    expect(repository.getStockGroupSuggestions).toHaveBeenCalledWith("o");
    expect(repository.dismissStockGroup).toHaveBeenCalledWith({
      key: "k",
      ownerId: "o",
    });
  });
});

describe.each([
  [
    "createStockBrand",
    createStockBrandUseCase,
    { itemId: "i", name: "Italac", ownerId: "o" },
  ],
  [
    "updateStockBrand",
    updateStockBrandUseCase,
    { archived: true, brandId: "b", itemId: "i", ownerId: "o" },
  ],
  [
    "deleteStockBrand",
    deleteStockBrandUseCase,
    { brandId: "b", itemId: "i", ownerId: "o" },
  ],
  [
    "mergeStockItems",
    mergeStockItemsUseCase,
    { ownerId: "o", sourceItemIds: ["s"], targetItemId: "t" },
  ],
  [
    "splitStockBrand",
    splitStockBrandUseCase,
    { brandId: "b", itemId: "i", ownerId: "o" },
  ],
  ["getStockBrandPrices", getStockBrandPricesUseCase, { itemId: "i" }],
  [
    "getStockGroupSuggestions",
    getStockGroupSuggestionsUseCase,
    { ownerId: "o" },
  ],
  ["dismissStockGroup", dismissStockGroupUseCase, { key: "k", ownerId: "o" }],
] as const)("%s failure", (method, factory, params) => {
  it("SHOULD re-throw an error that is not a domain error untouched", async () => {
    const error = new Error("boom");

    (repository[method] as jest.Mock).mockRejectedValue(error);

    await expect(
      (
        factory(repositories) as { execute: (p: never) => Promise<unknown> }
      ).execute(params as never),
    ).rejects.toBe(error);
  });
});

describe.each([
  [
    "splitStockBrand",
    splitStockBrandUseCase,
    { brandId: "b", itemId: "i", ownerId: "o" },
  ],
  ["getStockBrandPrices", getStockBrandPricesUseCase, { itemId: "i" }],
  [
    "getStockGroupSuggestions",
    getStockGroupSuggestionsUseCase,
    { ownerId: "o" },
  ],
  ["dismissStockGroup", dismissStockGroupUseCase, { key: "k", ownerId: "o" }],
] as const)("%s domain failure", (method, factory, params) => {
  it("SHOULD add the use case to the context of a domain error AND re-throw it", async () => {
    const error = new GenericError();

    (repository[method] as jest.Mock).mockRejectedValue(error);

    await expect(
      (
        factory(repositories) as { execute: (p: never) => Promise<unknown> }
      ).execute(params as never),
    ).rejects.toBe(error);
    expect(error.context).toMatchObject({ useCase: expect.any(String) });
  });
});
