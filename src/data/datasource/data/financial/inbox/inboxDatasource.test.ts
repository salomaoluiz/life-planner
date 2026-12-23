import {
  ApiBusinessError,
  FamilyArchived,
  FinancialNotFound,
  GenericError,
  InboxItemNotOpen,
} from "@domain/entities/errors";
import { api } from "@infrastructure/api";

import financialInboxDatasource from "./index";

jest.mock("@infrastructure/api", () => ({
  api: { get: jest.fn(), post: jest.fn() },
}));

const item = {
  accountId: null,
  amount: 1234,
  categoryId: null,
  createdAt: "2026-12-16T15:02:11Z",
  creditCardId: "card-1",
  currency: "BRL",
  date: "2026-12-16",
  description: "Padaria",
  id: "item-1",
  kind: "EXPENSE",
  missingFxCount: 0,
  month: null,
  owner: "USER",
  ownerId: "owner-1",
  source: "API",
  sourceText: "Cartão Azul",
  tokenName: "iPhone Carteira",
};

const datasource = financialInboxDatasource();
const get = jest.mocked(api.get);
const post = jest.mocked(api.post);
const owners = { ownerIds: ["o1", "o2"] };

beforeEach(() => jest.clearAllMocks());

it("SHOULD GET the inbox of the owners AND map the list", async () => {
  get.mockResolvedValueOnce({ count: 1, items: [item] });

  const result = await datasource.getItems(owners);

  expect(get).toHaveBeenCalledWith("/v1/finance/inbox?ownerId=o1&ownerId=o2");
  expect(result.count).toBe(1);
  expect(result.items[0]).toMatchObject({
    amount: 1234,
    date: expect.stringMatching(/^2026-12-16T/),
    description: "Padaria",
  });
});

it("SHOULD NOT call the API for an empty owner list", async () => {
  expect(await datasource.getItems({ ownerIds: [] })).toEqual({
    count: 0,
    items: [],
    upcomingOrigins: [],
  });
  expect(await datasource.getCount({ ownerIds: [] })).toBe(0);
  expect(get).not.toHaveBeenCalled();
});

it("SHOULD GET the count", async () => {
  get.mockResolvedValueOnce({ count: 3 });

  expect(await datasource.getCount({ ownerIds: ["o1"] })).toBe(3);
  expect(get).toHaveBeenCalledWith("/v1/finance/inbox/count?ownerId=o1");
});

it("SHOULD discard an item AND return it", async () => {
  post.mockResolvedValueOnce(item);

  const result = await datasource.discardItem("item-1");

  expect(post).toHaveBeenCalledWith("/v1/finance/inbox/item-1/discard", {});
  expect(result.id).toBe("item-1");
});

it("SHOULD map the 409 INBOX_ITEM_NOT_OPEN of discard to InboxItemNotOpen AND other refusals", async () => {
  post.mockRejectedValueOnce(
    new ApiBusinessError("Conflict", 409, {}, { code: "INBOX_ITEM_NOT_OPEN" }),
  );
  await expect(datasource.discardItem("item-1")).rejects.toBeInstanceOf(
    InboxItemNotOpen,
  );

  post.mockRejectedValueOnce(new ApiBusinessError("Conflict", 409));
  await expect(datasource.discardItem("item-1")).rejects.toBeInstanceOf(
    GenericError,
  );

  post.mockRejectedValueOnce(new ApiBusinessError("Not found", 404));
  await expect(datasource.discardItem("item-1")).rejects.toBeInstanceOf(
    FinancialNotFound,
  );

  post.mockRejectedValueOnce(new ApiBusinessError("Family is archived", 422));
  await expect(datasource.discardItem("item-1")).rejects.toBeInstanceOf(
    FamilyArchived,
  );
});

it("SHOULD restore an item AND map a 409 to GenericError", async () => {
  post.mockResolvedValueOnce(item);

  expect((await datasource.restoreItem("item-1")).id).toBe("item-1");
  expect(post).toHaveBeenCalledWith("/v1/finance/inbox/item-1/restore", {});

  post.mockRejectedValueOnce(
    new ApiBusinessError(
      "Conflict",
      409,
      {},
      { code: "INBOX_ITEM_NOT_DISCARDED" },
    ),
  );
  await expect(datasource.restoreItem("item-1")).rejects.toBeInstanceOf(
    GenericError,
  );
});

describe("getUpcoming (spec 172)", () => {
  it("SHOULD GET the upcoming route with the owners, the filter AND the language", async () => {
    get.mockResolvedValueOnce({ from: "2027-01", items: [], to: "2027-12" });

    const result = await datasource.getUpcoming({
      locale: "pt-BR",
      months: 12,
      originId: "fin-1",
      ownerIds: ["o1", "o2"],
      source: "FINANCING",
    });

    expect(get).toHaveBeenCalledWith(
      "/v1/finance/inbox/upcoming?ownerId=o1&ownerId=o2&months=12&source=FINANCING&originId=fin-1&locale=pt-BR",
    );
    expect(result.from).toBe("2027-01");
  });

  it("SHOULD return the empty result without a request when there are no owners", async () => {
    const result = await datasource.getUpcoming({ ownerIds: [] });

    expect(get).not.toHaveBeenCalled();
    expect(result.items).toEqual([]);
  });

  it("SHOULD wrap a failure", async () => {
    get.mockRejectedValueOnce(new Error("boom"));

    await expect(
      datasource.getUpcoming({ ownerIds: ["o1"] }),
    ).rejects.toBeInstanceOf(GenericError);
  });
});
