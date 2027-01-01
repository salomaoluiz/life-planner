import { repositoriesMocks } from "@data/repositories/mocks/index.mocks";
import { BusinessError } from "@domain/entities/errors";
import UserEntityFixture from "@domain/entities/user/mocks/UserEntity.fixture";

import updateUserLanguageUseCase from "./updateUserLanguageUseCase";

const userRepository = jest.mocked(repositoriesMocks.userRepository);

beforeEach(() => {
  jest.clearAllMocks();
});

it("SHOULD save the language through the repository", async () => {
  userRepository.updateLanguage.mockResolvedValue({
    ...new UserEntityFixture().withDefault().build(),
    language: "pt-BR",
  });

  const result = await updateUserLanguageUseCase(repositoriesMocks).execute({
    language: "pt-BR",
  });

  expect(userRepository.updateLanguage).toHaveBeenCalledWith("pt-BR");
  expect(result.language).toBe("pt-BR");
});

it("SHOULD add the use case context to a BusinessError and rethrow", async () => {
  const business = new BusinessError();
  userRepository.updateLanguage.mockRejectedValueOnce(business);

  await expect(
    updateUserLanguageUseCase(repositoriesMocks).execute({ language: "en-US" }),
  ).rejects.toBe(business);
  expect(business).toHaveProperty("context", {
    useCase: "updateUserLanguageUseCase",
  });
});

it("SHOULD rethrow unknown errors", async () => {
  const unknown = new Error("boom");
  userRepository.updateLanguage.mockRejectedValueOnce(unknown);

  await expect(
    updateUserLanguageUseCase(repositoriesMocks).execute({ language: "en-US" }),
  ).rejects.toBe(unknown);
});
