import ConfigsEntity, {
  ThemeMode,
} from "@domain/entities/configs/ConfigsEntity";
import { CacheStringKeys } from "@infrastructure/cache";
import { StorageKeys } from "@infrastructure/storage";

import { mocks, setup, spies } from "./mocks/getConfigs.mocks";

it("should return the default configs when nothing is stored", async () => {
  const result = await setup();

  expect(result).toEqual(ConfigsEntity.defaultConfigs("en-US"));
});

it("should default the language to pt-BR on a Portuguese device", async () => {
  spies.deviceLocale.mockReturnValue("pt-BR");

  const result = await setup();

  expect(result.language).toBe("pt-BR");
  expect(result.themeMode).toBe(ThemeMode.SYSTEM);
});

it("should default the language to en-US on any other device", async () => {
  spies.deviceLocale.mockReturnValue("fr-FR");

  expect((await setup()).language).toBe("en-US");
});

it("should return the configs of the device storage", async () => {
  spies.getString.mockReturnValue(
    JSON.stringify({ language: "pt-BR", theme_mode: ThemeMode.DARK }),
  );

  const result = await setup();

  expect(spies.getString).toHaveBeenCalledWith(
    StorageKeys.string.DEVICE_CONFIGS,
  );
  expect(result).toEqual(
    new ConfigsEntity({ language: "pt-BR", themeMode: ThemeMode.DARK }),
  );
  expect(spies.getCache).not.toHaveBeenCalled();
});

it("should fall back to the device language WHEN the stored language is invalid", async () => {
  spies.getString.mockReturnValue(JSON.stringify({ language: "fr-FR" }));
  spies.deviceLocale.mockReturnValue("pt-BR");

  expect((await setup()).language).toBe("pt-BR");
});

it("should ignore a corrupted stored value", async () => {
  spies.getString.mockReturnValue("{not json");

  expect(await setup()).toEqual(ConfigsEntity.defaultConfigs("en-US"));
});

it("should migrate the legacy cached configs to the device storage once", async () => {
  spies.getCache.mockReturnValue(mocks.configsModel);

  const result = await setup();

  expect(result).toEqual(
    new ConfigsEntity({
      language: mocks.configsModel.language,
      themeMode: ThemeMode.SYSTEM,
    }),
  );
  expect(spies.setString).toHaveBeenCalledWith(
    StorageKeys.string.DEVICE_CONFIGS,
    JSON.stringify(mocks.configsModel),
  );
  expect(spies.invalidateCache).toHaveBeenCalledWith(
    CacheStringKeys.CACHE_CONFIGS_DATA,
  );
});

it("should migrate a legacy cached dark_mode to a theme mode", async () => {
  spies.getCache.mockReturnValue({ dark_mode: true, language: "en-US" });

  const result = await setup();

  expect(result.themeMode).toBe(ThemeMode.DARK);
});
