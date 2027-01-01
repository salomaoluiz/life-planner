import { IUseCaseFactoryWithParamResponse } from "@application/useCases/types";
import { isLanguage, Language } from "@domain/entities/configs/languages";
import Repositories from "@domain/repositories";

export interface SyncUserLanguageUseCaseParams {
  // Language of the user on the server: `null` = never chosen, `undefined` = not known (nothing to do).
  serverLanguage?: Language | null;
  // Language the app shows right now.
  shownLanguage: string;
}

export interface SyncUserLanguageUseCaseResult {
  // Set when the app must switch to this language.
  apply?: Language;
}

// Fix 14 FR 8: the server language wins over the device; the device value only fills a server `null`.
function syncUserLanguageUseCase(
  repositories: Repositories,
): IUseCaseFactoryWithParamResponse<
  SyncUserLanguageUseCaseParams,
  SyncUserLanguageUseCaseResult
> {
  return {
    execute: async ({ serverLanguage, shownLanguage }) => {
      if (isLanguage(serverLanguage)) {
        if (serverLanguage === shownLanguage) {
          return {};
        }

        const configs = await repositories.configsRepository.getConfigs();

        await repositories.configsRepository.saveConfigs({
          language: serverLanguage,
          themeMode: configs.themeMode,
        });

        return { apply: serverLanguage };
      }

      if (serverLanguage === null && isLanguage(shownLanguage)) {
        try {
          await repositories.userRepository.updateLanguage(shownLanguage);
        } catch {
          // The language is already applied on the device; the next app start tries again while the server is null.
        }
      }

      return {};
    },
    uniqueName: "user.sync_user_language_use_case",
  };
}

export default syncUserLanguageUseCase;
