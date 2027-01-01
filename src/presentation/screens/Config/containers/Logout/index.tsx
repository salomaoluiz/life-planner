import { router } from "expo-router";
import { useEffect } from "react";

import { clearDescriptionDictionary } from "@application/descriptionDictionary";
import { useCases } from "@application/useCases";
import { Button } from "@components";
import { clearSessionExpiredNotice } from "@infrastructure/api";
import { resetFetcherData, useMutation } from "@infrastructure/fetcher";
import { useTranslation } from "@presentation/i18n";
import settingsTestIds from "@screens/Config/testIds";
import unregisterThisDevice from "@screens/Notifications/hooks/unregisterThisDevice";

function Logout() {
  const { isFetching, mutate, status } = useMutation<void, void>({
    cacheKey: [],
    fetch: async () => {
      // Spec 124 FR 22: this device stops receiving notices of the account that is leaving.
      await unregisterThisDevice();

      await useCases.logoutUseCase.execute();
      // Spec 129 FR 21: the description dictionary is private data of the account that is leaving.
      await clearDescriptionDictionary();
    },
  });
  const { t } = useTranslation();

  useEffect(() => {
    if (status === "success") {
      // A manual logout must never leave the "session expired" notice behind.
      clearSessionExpiredNotice();
      router.replace("/login");
      // Drop the cached user so going back does not reveal app screens.
      void resetFetcherData();
    }
  }, [status]);

  function onPress() {
    mutate();
  }

  return (
    <Button.Ghost
      disabled={isFetching}
      icon={"logout"}
      inline
      label={t("configurations.logout")}
      onPress={onPress}
      testID={settingsTestIds.logoutButton}
      tone={"expense"}
    />
  );
}

export default Logout;
