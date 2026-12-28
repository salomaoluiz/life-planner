import { repositoriesMocks } from "@data/repositories/mocks/index.mocks";
import { BusinessError, GenericError } from "@domain/entities/errors";
import FinancialInboxItemEntity from "@domain/entities/financial/FinancialInboxItemEntity";
import { OwnerType } from "@domain/entities/user/OwnerEntity";

import discardInboxItemUseCase from "./discardInboxItemUseCase";
import getInboxCountUseCase from "./getInboxCountUseCase";
import getInboxItemsUseCase from "./getInboxItemsUseCase";
import getInboxUpcomingUseCase from "./getInboxUpcomingUseCase";
import restoreInboxItemUseCase from "./restoreInboxItemUseCase";

const inbox = jest.mocked(repositoriesMocks.financialRepository.inbox);

const item = new FinancialInboxItemEntity({
  accountId: null,
  amount: 1234,
  categoryId: null,
  createdAt: "2026-12-16T15:02:11Z",
  creditCardId: "card-1",
  date: "2026-12-16T03:00:00.000Z",
  description: "Padaria",
  id: "item-1",
  kind: "EXPENSE",
  missingFxCount: 0,
  month: null,
  owner: OwnerType.USER,
  ownerId: "owner-1",
  source: "API",
  sourceText: "Cartão Azul",
  tokenName: "iPhone Carteira",
});

beforeEach(() => jest.clearAllMocks());

it("SHOULD read the inbox list as DTOs AND return the count", async () => {
  inbox.getItems.mockResolvedValueOnce({
    count: 1,
    items: [item],
    upcomingOrigins: [],
  });
  inbox.getCount.mockResolvedValueOnce(1);

  const list = await getInboxItemsUseCase(repositoriesMocks).execute({
    ownerIds: ["owner-1"],
  });
  const count = await getInboxCountUseCase(repositoriesMocks).execute({
    ownerIds: ["owner-1"],
  });

  expect(inbox.getItems).toHaveBeenCalledWith({ ownerIds: ["owner-1"] });
  expect(inbox.getCount).toHaveBeenCalledWith({ ownerIds: ["owner-1"] });
  expect(list.count).toBe(1);
  expect(list.items[0]).toMatchObject({
    amount: 1234,
    description: "Padaria",
    owner: "USER",
  });
  expect(count).toBe(1);
});

it("SHOULD discard AND restore an item returning its DTO", async () => {
  inbox.discardItem.mockResolvedValueOnce(item);
  inbox.restoreItem.mockResolvedValueOnce(item);

  expect(
    (await discardInboxItemUseCase(repositoriesMocks).execute({ id: "item-1" }))
      .id,
  ).toBe("item-1");
  expect(
    (await restoreInboxItemUseCase(repositoriesMocks).execute({ id: "item-1" }))
      .id,
  ).toBe("item-1");

  expect(inbox.discardItem).toHaveBeenCalledWith("item-1");
  expect(inbox.restoreItem).toHaveBeenCalledWith("item-1");
});

it.each([
  [
    "get items",
    async () =>
      await getInboxItemsUseCase(repositoriesMocks).execute({
        ownerIds: ["o1"],
      }),
    () => inbox.getItems,
    "financial.getInboxItemsUseCase",
  ],
  [
    "get count",
    async () =>
      await getInboxCountUseCase(repositoriesMocks).execute({
        ownerIds: ["o1"],
      }),
    () => inbox.getCount,
    "financial.getInboxCountUseCase",
  ],
  [
    "discard",
    async () =>
      await discardInboxItemUseCase(repositoriesMocks).execute({ id: "i1" }),
    () => inbox.discardItem,
    "financial.discardInboxItemUseCase",
  ],
  [
    "restore",
    async () =>
      await restoreInboxItemUseCase(repositoriesMocks).execute({ id: "i1" }),
    () => inbox.restoreItem,
    "financial.restoreInboxItemUseCase",
  ],
])(
  "SHOULD add the %s use case to a business error AND rethrow it",
  async (_name, run, spy, context) => {
    spy().mockRejectedValueOnce(new BusinessError());

    const error = await run().catch((err: unknown) => err);

    expect(error).toBeInstanceOf(BusinessError);
    expect((error as BusinessError).context).toMatchObject({
      useCase: context,
    });
  },
);

it("SHOULD rethrow an unknown error untouched AND expose unique names", async () => {
  const plain = new Error("boom");
  inbox.getItems.mockRejectedValueOnce(plain);

  await expect(
    getInboxItemsUseCase(repositoriesMocks).execute({ ownerIds: ["o1"] }),
  ).rejects.toBe(plain);

  expect(getInboxItemsUseCase(repositoriesMocks).uniqueName).toBe(
    "financial.get_inbox_items_use_case",
  );
  expect(getInboxCountUseCase(repositoriesMocks).uniqueName).toBe(
    "financial.get_inbox_count_use_case",
  );
  expect(discardInboxItemUseCase(repositoriesMocks).uniqueName).toBe(
    "financial.discard_inbox_item_use_case",
  );
  expect(restoreInboxItemUseCase(repositoriesMocks).uniqueName).toBe(
    "financial.restore_inbox_item_use_case",
  );
});

it("SHOULD read the upcoming items as a DTO", async () => {
  const upcoming = {
    from: "2027-01",
    fxMissingCount: 0,
    items: [],
    origins: [],
    to: "2027-12",
    totals: {
      amount: 0,
      byMonth: [],
      bySource: { FINANCING: 0, GOAL: 0, REINVESTMENT: 0 },
      count: 0,
    },
  };

  inbox.getUpcoming.mockResolvedValueOnce(upcoming);

  const result = await getInboxUpcomingUseCase(repositoriesMocks).execute({
    ownerIds: ["owner-1"],
  });

  expect(result.from).toBe("2027-01");
  expect(inbox.getUpcoming).toHaveBeenCalledWith({ ownerIds: ["owner-1"] });
  expect(getInboxUpcomingUseCase(repositoriesMocks).uniqueName).toBe(
    "financial.get_inbox_upcoming_use_case",
  );
});

it("SHOULD add context AND re-throw WHEN the upcoming read fails", async () => {
  const error = new GenericError();

  inbox.getUpcoming.mockRejectedValueOnce(error);

  await expect(
    getInboxUpcomingUseCase(repositoriesMocks).execute({ ownerIds: ["o"] }),
  ).rejects.toBe(error);
});

it("SHOULD re-throw an error that is not a DefaultError untouched", async () => {
  const error = new Error("boom");

  inbox.getUpcoming.mockRejectedValueOnce(error);

  await expect(
    getInboxUpcomingUseCase(repositoriesMocks).execute({ ownerIds: ["o"] }),
  ).rejects.toBe(error);
});
