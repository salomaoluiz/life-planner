import { ConnectivityError } from "@domain/entities/errors";
import { api } from "@infrastructure/api";
import { asyncStorage } from "@infrastructure/storage";

import getDescriptionDictionary from "./api/getDescriptionDictionary";
import { deleteStored, readStored, writeStored } from "./storage";

jest.mock("@infrastructure/api", () => ({
  api: { getConditional: jest.fn() },
}));
jest.mock("@infrastructure/storage", () => ({
  asyncStorage: {
    deleteItem: jest.fn(),
    getString: jest.fn(),
    setString: jest.fn(),
  },
}));

const storage = jest.mocked(asyncStorage);
const stored = {
  etag: '"v1"',
  payload: {
    entries: [],
    lookups: { accounts: {}, cards: {}, categories: {}, tags: {} },
    version: 1,
  },
  savedAt: "2026-11-30T10:00:00.000Z",
  version: 1,
};

beforeEach(() => jest.clearAllMocks());

describe("getDescriptionDictionary", () => {
  it("SHOULD revalidate the route with the stored etag and map a 200", async () => {
    jest.mocked(api.getConditional).mockResolvedValueOnce({
      etag: '"v2"',
      json: { entries: [], version: 1 },
      notModified: false,
    });

    const result = await getDescriptionDictionary('"v1"');

    expect(api.getConditional).toHaveBeenCalledWith(
      "/v1/finance/transactions/description-dictionary",
      '"v1"',
    );
    expect(result).toMatchObject({ etag: '"v2"', notModified: false });
  });

  it("SHOULD answer notModified on 304", async () => {
    jest
      .mocked(api.getConditional)
      .mockResolvedValueOnce({ notModified: true });

    expect(await getDescriptionDictionary('"v1"')).toEqual({
      notModified: true,
    });
  });

  it("SHOULD rethrow the connectivity error", async () => {
    jest
      .mocked(api.getConditional)
      .mockRejectedValueOnce(new ConnectivityError());

    await expect(getDescriptionDictionary()).rejects.toBeInstanceOf(
      ConnectivityError,
    );
  });
});

describe("storage", () => {
  it("SHOULD read and write one key per user", () => {
    writeStored("user-1", stored);

    expect(storage.setString).toHaveBeenCalledWith(
      "finance.descriptionDictionary.user-1",
      JSON.stringify(stored),
    );

    storage.getString.mockReturnValueOnce(JSON.stringify(stored));
    expect(readStored("user-1")).toEqual(stored);
    expect(storage.getString).toHaveBeenCalledWith(
      "finance.descriptionDictionary.user-1",
    );
  });

  it.each([null, "not json", "{}", '{"payload":{}}'])(
    "SHOULD treat %s as no stored copy",
    (raw) => {
      storage.getString.mockReturnValueOnce(raw);

      expect(readStored("user-1")).toBeUndefined();
    },
  );

  it("SHOULD delete the key of the user", () => {
    deleteStored("user-1");

    expect(storage.deleteItem).toHaveBeenCalledWith(
      "finance.descriptionDictionary.user-1",
    );
  });
});
