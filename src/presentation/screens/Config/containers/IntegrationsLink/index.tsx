import { router } from "expo-router";

import { Badge, Button } from "@components";
import { useTranslation } from "@presentation/i18n";
import pluralKey from "@presentation/i18n/pluralKey";

import { useIntegrationsLinkViewModel } from "./hooks";

// Spec 165 F5: the entry of Configurações › Integrações, right under Notifications, with the count chip.
function IntegrationsLink() {
  const { t } = useTranslation();
  const { count, hasTokens } = useIntegrationsLinkViewModel();

  return (
    <Button.Secondary
      icon="connection"
      label={t("configurations.integrations.title")}
      onPress={() => router.push("/integrations" as never)}
      testID="config.integrations.link"
      trailing={
        hasTokens ? (
          <Badge
            label={t(pluralKey("configurations.integrations.count", count), {
              count,
            })}
            testID="config.integrations.count"
          />
        ) : undefined
      }
    />
  );
}

export default IntegrationsLink;
