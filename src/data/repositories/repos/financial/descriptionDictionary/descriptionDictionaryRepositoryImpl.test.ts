import { datasourcesMocks } from "@data/datasource/mocks/index.mocks";
import { ConnectivityError } from "@domain/entities/errors";
import { DescriptionDictionaryEntity } from "@domain/entities/financial/DescriptionDictionaryEntity";

import descriptionDictionaryRepository from "./descriptionDictionaryRepositoryImpl";

const datasource = jest.mocked(
  datasourcesMocks.financialDescriptionDictionaryDatasource,
);
const empty = { accounts: {}, cards: {}, categories: {}, tags: {} };
function entity(version = 1): DescriptionDictionaryEntity {
  return { entries: [], lookups: empty, version };
}
function stored(version = 1) {
  return {
    etag: '"v1"',
    payload: entity(),
    savedAt: "2026-11-30T10:00:00.000Z",
    version,
  };
}

let setup: ReturnType<typeof descriptionDictionaryRepository>;

beforeEach(() => {
  jest.clearAllMocks();
  setup = descriptionDictionaryRepository(datasourcesMocks);
});

describe("load", () => {
  it("SHOULD return the stored payload", () => {
    datasource.readStored.mockReturnValueOnce(stored());

    expect(setup.load("user-1")).toEqual(entity());
  });

  it("SHOULD discard a stored copy of another version", () => {
    datasource.readStored.mockReturnValueOnce(stored(2));

    expect(setup.load("user-1")).toBeUndefined();
  });

  it("SHOULD return undefined WHEN nothing is stored", () => {
    datasource.readStored.mockReturnValueOnce(undefined);

    expect(setup.load("user-1")).toBeUndefined();
  });
});

describe("revalidate", () => {
  it("SHOULD keep the stored copy on 304, sending its etag", async () => {
    datasource.readStored.mockReturnValueOnce(stored());
    datasource.getDescriptionDictionary.mockResolvedValueOnce({
      notModified: true,
    });

    expect(await setup.revalidate("user-1")).toEqual(entity());
    expect(datasource.getDescriptionDictionary).toHaveBeenCalledWith('"v1"');
    expect(datasource.writeStored).not.toHaveBeenCalled();
  });

  it("SHOULD replace the stored copy on 200", async () => {
    datasource.readStored.mockReturnValueOnce(stored());
    const fresh = { ...entity(), entries: [{ key: "x" }] } as never;

    datasource.getDescriptionDictionary.mockResolvedValueOnce({
      entity: fresh,
      etag: '"v2"',
      notModified: false,
    });

    expect(await setup.revalidate("user-1")).toBe(fresh);
    expect(datasource.writeStored).toHaveBeenCalledWith(
      "user-1",
      expect.objectContaining({ etag: '"v2"', payload: fresh, version: 1 }),
    );
  });

  it("SHOULD download without an etag WHEN the stored copy has another version", async () => {
    datasource.readStored.mockReturnValueOnce(stored(9));
    datasource.getDescriptionDictionary.mockResolvedValueOnce({
      entity: entity(),
      etag: '"v2"',
      notModified: false,
    });

    await setup.revalidate("user-1");

    expect(datasource.getDescriptionDictionary).toHaveBeenCalledWith(undefined);
  });

  it("SHOULD keep the stored copy silently WHEN the request fails", async () => {
    datasource.readStored.mockReturnValueOnce(stored());
    datasource.getDescriptionDictionary.mockRejectedValueOnce(
      new ConnectivityError(),
    );

    expect(await setup.revalidate("user-1")).toEqual(entity());
  });

  it("SHOULD return undefined WHEN nothing is stored and the request fails", async () => {
    datasource.readStored.mockReturnValueOnce(undefined);
    datasource.getDescriptionDictionary.mockRejectedValueOnce(
      new ConnectivityError(),
    );

    expect(await setup.revalidate("user-1")).toBeUndefined();
  });

  it("SHOULD ignore a payload of another format", async () => {
    datasource.readStored.mockReturnValueOnce(stored());
    datasource.getDescriptionDictionary.mockResolvedValueOnce({
      entity: entity(2),
      notModified: false,
    });

    expect(await setup.revalidate("user-1")).toEqual(entity());
    expect(datasource.writeStored).not.toHaveBeenCalled();
  });
});

describe("save and clear", () => {
  it("SHOULD keep the stored etag WHEN saving a local update", () => {
    datasource.readStored.mockReturnValueOnce(stored());

    setup.save("user-1", entity());

    expect(datasource.writeStored).toHaveBeenCalledWith(
      "user-1",
      expect.objectContaining({ etag: '"v1"', version: 1 }),
    );
  });

  it("SHOULD delete the stored copy", () => {
    setup.clear("user-1");

    expect(datasource.deleteStored).toHaveBeenCalledWith("user-1");
  });
});
