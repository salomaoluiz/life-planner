import { repositoriesMocks } from "@data/repositories/mocks/index.mocks";
import { ThemeMode } from "@domain/entities/configs/ConfigsEntity";

import syncUserLanguageUseCase from "./syncUserLanguageUseCase";

const configsRepository = jest.mocked(repositoriesMocks.configsRepository);
const userRepository = jest.mocked(repositoriesMocks.userRepository);

beforeEach(() => {
  jest.clearAllMocks();
  configsRepository.getConfigs.mockResolvedValue({
    language: "en-US",
    themeMode: ThemeMode.DARK,
  });
});

async function run(
  params: Parameters<ReturnType<typeof syncUserLanguageUseCase>["execute"]>[0],
) {
  return syncUserLanguageUseCase(repositoriesMocks).execute(params);
}

it("SHOULD apply and save on the device the server language WHEN it differs from the one shown", async () => {
  const result = await run({ serverLanguage: "pt-BR", shownLanguage: "en-US" });

  expect(result).toEqual({ apply: "pt-BR" });
  expect(configsRepository.saveConfigs).toHaveBeenCalledWith({
    language: "pt-BR",
    themeMode: ThemeMode.DARK,
  });
  expect(userRepository.updateLanguage).not.toHaveBeenCalled();
});

it("SHOULD do nothing WHEN the server language is the one shown", async () => {
  const result = await run({ serverLanguage: "pt-BR", shownLanguage: "pt-BR" });

  expect(result).toEqual({});
  expect(configsRepository.saveConfigs).not.toHaveBeenCalled();
  expect(userRepository.updateLanguage).not.toHaveBeenCalled();
});

it("SHOULD send the shown language ONCE WHEN the server language is null", async () => {
  const result = await run({ serverLanguage: null, shownLanguage: "pt-BR" });

  expect(result).toEqual({});
  expect(userRepository.updateLanguage).toHaveBeenCalledTimes(1);
  expect(userRepository.updateLanguage).toHaveBeenCalledWith("pt-BR");
  expect(configsRepository.saveConfigs).not.toHaveBeenCalled();
});

it("SHOULD swallow a failed PATCH WHEN the server language is null (retry on the next start)", async () => {
  userRepository.updateLanguage.mockRejectedValueOnce(new Error("offline"));

  await expect(
    run({ serverLanguage: null, shownLanguage: "en-US" }),
  ).resolves.toEqual({});
});

it("SHOULD do nothing WHEN the server language is not known", async () => {
  const result = await run({ shownLanguage: "en-US" });

  expect(result).toEqual({});
  expect(userRepository.updateLanguage).not.toHaveBeenCalled();
  expect(configsRepository.saveConfigs).not.toHaveBeenCalled();
});

it("SHOULD not send a shown language the API does not accept", async () => {
  await run({ serverLanguage: null, shownLanguage: "fr-FR" });

  expect(userRepository.updateLanguage).not.toHaveBeenCalled();
});
