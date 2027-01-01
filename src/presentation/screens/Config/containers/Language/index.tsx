import { useState } from "react";

import { useCases } from "@application/useCases";
import { SelectField, Toast } from "@components";
import { isLanguage } from "@domain/entities/configs/languages";
import { captureException } from "@infrastructure/monitoring";
import { useTranslation, useTranslationLocale } from "@presentation/i18n";
import settingsTestIds from "@screens/Config/testIds";

function Language() {
  const { availableLanguages, changeLocale, getLocale } =
    useTranslationLocale();
  const { t } = useTranslation();
  const [localLanguage, setLocalLanguage] = useState(getLocale().languageTag);
  const [errorVisible, setErrorVisible] = useState(false);

  async function saveOnServer(value: string) {
    if (!isLanguage(value)) {
      return;
    }

    try {
      await useCases.updateUserLanguageUseCase.execute({ language: value });
    } catch (error) {
      // Fix 14 FR 9: the language stays applied on the device (no rollback); the next app start retries while the
      // server value is still null.
      captureException(error as Error);
      setErrorVisible(true);
    }
  }

  function onChange(value: string) {
    setLocalLanguage(value);
    // Saves the language on the device and applies it at once.
    changeLocale(value);
    void saveOnServer(value);
  }

  return (
    <>
      <SelectField
        closeLabel={t("common.actions.close")}
        label={t("configurations.configs.language.title")}
        onChange={onChange}
        options={availableLanguages.map((locale) => ({
          label: locale,
          value: locale,
        }))}
        sheetTitle={t("configurations.configs.language.title")}
        testID="language-picker"
        value={localLanguage}
      />
      <Toast
        icon="alert-outline"
        message={t("errors.generic.description")}
        onHide={() => setErrorVisible(false)}
        testID={settingsTestIds.languageError}
        visible={errorVisible}
      />
    </>
  );
}

export default Language;
