import ConfigsModel from "@data/models/configs/ConfigsModel";
import ConfigsEntity from "@domain/entities/configs/ConfigsEntity";
import { isLanguage } from "@domain/entities/configs/languages";
import cache, { CacheStringKeys } from "@infrastructure/cache";
import { getDeviceLocaleTag } from "@infrastructure/locale";
import { asyncStorage, StorageKeys } from "@infrastructure/storage";

async function getConfigs() {
  const defaults = ConfigsEntity.defaultConfigs(getDeviceLocaleTag());
  const stored = readStored();

  if (stored) {
    const model = ConfigsModel.fromJSON(stored);

    return new ConfigsEntity({
      language: isLanguage(model.language) ? model.language : defaults.language,
      themeMode: model.themeMode,
    });
  }

  return defaults;
}

// Fix 14: the device configs live in the persistent storage (not in the cache), so logout and session expiry,
// which clear the whole cache, no longer erase the language and the theme.
function readStored(): Record<string, unknown> | undefined {
  const raw = asyncStorage.getString(StorageKeys.string.DEVICE_CONFIGS);

  if (raw) {
    try {
      return JSON.parse(raw) as Record<string, unknown>;
    } catch {
      return undefined;
    }
  }

  // One-time migration of the entry that older versions kept in the cache.
  const legacy = cache.get<Record<string, unknown>>(
    CacheStringKeys.CACHE_CONFIGS_DATA,
  );

  if (legacy) {
    asyncStorage.setString(
      StorageKeys.string.DEVICE_CONFIGS,
      JSON.stringify(legacy),
    );
    cache.invalidate(CacheStringKeys.CACHE_CONFIGS_DATA);
  }

  return legacy ?? undefined;
}

export default getConfigs;
