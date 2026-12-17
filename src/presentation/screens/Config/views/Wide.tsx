import { View } from "react-native";

import { Card, Screen, ScreenHeader } from "@components";
import { useTranslation } from "@presentation/i18n";

import {
  DeleteAccount,
  IntegrationsLink,
  Language,
  Logout,
  NotificationsLink,
  Theme,
  Versions,
} from "../containers";
import useStyles from "../styles";

function Wide() {
  const { styles } = useStyles();
  const { t } = useTranslation();

  return (
    <Screen scroll testID="settings">
      <ScreenHeader title={t("configurations.routeTitle")} />
      <Card padding="lg" testID="settings-card">
        <View style={styles.fields}>
          <Theme />
          <Language />
        </View>
      </Card>
      <NotificationsLink />
      <IntegrationsLink />
      <View style={styles.logout}>
        <Logout />
        <DeleteAccount />
      </View>
      <Versions />
    </Screen>
  );
}

export default Wide;
