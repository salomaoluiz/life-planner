import ConfigsEntity, {
  ThemeMode,
} from "@domain/entities/configs/ConfigsEntity";
import cache from "@infrastructure/cache";

import getConfigs from "./getConfigs";
import saveConfigs from "./saveConfigs";

// Fix 14 FR 10: logout and session expiry call cache.invalidateAll(); the device configs must survive it.
it("SHOULD keep the saved language and theme after cache.invalidateAll (logout / session expiry)", async () => {
  await saveConfigs({ language: "pt-BR", themeMode: ThemeMode.DARK });

  cache.invalidateAll();

  expect(await getConfigs()).toEqual(
    new ConfigsEntity({ language: "pt-BR", themeMode: ThemeMode.DARK }),
  );
});
