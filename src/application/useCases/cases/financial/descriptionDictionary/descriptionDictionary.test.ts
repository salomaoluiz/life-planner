import { repositoriesMocks } from "@data/repositories/mocks/index.mocks";
import { GenericError } from "@domain/entities/errors";

import clearDescriptionDictionaryUseCase from "./clearDescriptionDictionaryUseCase";
import getDescriptionDictionaryUseCase from "./getDescriptionDictionaryUseCase";
import saveDescriptionDictionaryUseCase from "./saveDescriptionDictionaryUseCase";

const repository = jest.mocked(
  repositoriesMocks.financialRepository.descriptionDictionary,
);
const dictionary = {
  entries: [],
  lookups: { accounts: {}, cards: {}, categories: {}, tags: {} },
  version: 1,
};

beforeEach(() => jest.clearAllMocks());

describe("getDescriptionDictionaryUseCase", () => {
  it("SHOULD read only the stored copy WHEN not revalidating", async () => {
    repository.load.mockReturnValueOnce(dictionary);

    const result = await getDescriptionDictionaryUseCase(
      repositoriesMocks,
    ).execute({ revalidate: false, userId: "user-1" });

    expect(result).toBe(dictionary);
    expect(repository.revalidate).not.toHaveBeenCalled();
  });

  it("SHOULD revalidate WHEN asked", async () => {
    repository.revalidate.mockResolvedValueOnce(dictionary);

    const result = await getDescriptionDictionaryUseCase(
      repositoriesMocks,
    ).execute({ revalidate: true, userId: "user-1" });

    expect(result).toBe(dictionary);
    expect(repository.load).not.toHaveBeenCalled();
  });

  it("SHOULD add the use case to the context of a default error", async () => {
    const error = new GenericError();

    repository.revalidate.mockRejectedValueOnce(error);

    await expect(
      getDescriptionDictionaryUseCase(repositoriesMocks).execute({
        revalidate: true,
        userId: "user-1",
      }),
    ).rejects.toBe(error);
  });
});

describe("saveDescriptionDictionaryUseCase", () => {
  it("SHOULD store the dictionary of the user", async () => {
    await saveDescriptionDictionaryUseCase(repositoriesMocks).execute({
      dictionary,
      userId: "user-1",
    });

    expect(repository.save).toHaveBeenCalledWith("user-1", dictionary);
  });
});

describe("clearDescriptionDictionaryUseCase", () => {
  it("SHOULD delete the stored copy of the user", async () => {
    await clearDescriptionDictionaryUseCase(repositoriesMocks).execute({
      userId: "user-1",
    });

    expect(repository.clear).toHaveBeenCalledWith("user-1");
  });

  it("SHOULD rethrow errors", async () => {
    repository.clear.mockImplementationOnce(() => {
      throw new GenericError();
    });

    await expect(
      clearDescriptionDictionaryUseCase(repositoriesMocks).execute({
        userId: "user-1",
      }),
    ).rejects.toBeInstanceOf(GenericError);
  });
});
