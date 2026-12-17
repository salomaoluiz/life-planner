import { datasourcesMocks } from "@data/datasource/mocks/index.mocks";

import inboxRepositoryImpl from "./inboxRepositoryImpl";

const datasource = jest.mocked(datasourcesMocks.financialInboxDatasource);
const repository = inboxRepositoryImpl(datasourcesMocks);

beforeEach(() => jest.clearAllMocks());

it("SHOULD forward every inbox operation to the datasource", async () => {
  const item = { id: "item-1" };
  datasource.getItems.mockResolvedValueOnce({
    count: 1,
    items: [item],
  } as never);
  datasource.getCount.mockResolvedValueOnce(1);
  datasource.discardItem.mockResolvedValueOnce(item as never);
  datasource.restoreItem.mockResolvedValueOnce(item as never);

  expect(await repository.getItems({ ownerIds: ["o1"] })).toEqual({
    count: 1,
    items: [item],
  });
  expect(await repository.getCount({ ownerIds: ["o1"] })).toBe(1);
  expect(await repository.discardItem("item-1")).toEqual(item);
  expect(await repository.restoreItem("item-1")).toEqual(item);

  expect(datasource.getItems).toHaveBeenCalledWith({ ownerIds: ["o1"] });
  expect(datasource.getCount).toHaveBeenCalledWith({ ownerIds: ["o1"] });
  expect(datasource.discardItem).toHaveBeenCalledWith("item-1");
  expect(datasource.restoreItem).toHaveBeenCalledWith("item-1");
});
