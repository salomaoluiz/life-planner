import { useEffect, useRef } from "react";

import { useUser } from "@application/providers/user";
import { useCases } from "@application/useCases";
import { captureException } from "@infrastructure/monitoring";

import useTranslationLocale from "./useTranslationLocale";

// Fix 14 FR 8: once per session, when `/user/me` arrives, the server language wins over the device one
// (applied and saved on the device); a server `null` receives the language shown now (one PATCH).
function useSyncUserLanguage() {
  const { data } = useUser();
  const { changeLocale, getLocale } = useTranslationLocale();
  const syncedUserId = useRef<string>();
  const profile = data?.profile;

  useEffect(() => {
    if (!profile) {
      // Logged out: the next login syncs again.
      syncedUserId.current = undefined;

      return;
    }

    if (profile.language === undefined || syncedUserId.current === profile.id) {
      return;
    }

    syncedUserId.current = profile.id;

    void useCases.syncUserLanguageUseCase
      .execute({
        serverLanguage: profile.language,
        shownLanguage: getLocale().languageTag,
      })
      .then(async ({ apply }) => (apply ? changeLocale(apply) : undefined))
      .catch((error: unknown) => captureException(error as Error));
  }, [profile?.id, profile?.language]);
}

export default useSyncUserLanguage;
