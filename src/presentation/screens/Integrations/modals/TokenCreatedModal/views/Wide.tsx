import { View } from "react-native";

import {
  AdaptiveViewProps,
  BottomSheet,
  Button,
  Callout,
  Card,
  Text,
} from "@components";
import { useTranslation } from "@presentation/i18n";

import { TokenCreatedVM } from "../hooks";
import useStyles from "../styles";
import tokenCreatedTestIds from "../testIds";

// Spec 165 F5 / modal layout rule: a small result dialog (≤ 520 px) on web/tablet and a bottom sheet on the phone.
function Wide({ vm }: AdaptiveViewProps<TokenCreatedVM>) {
  const { styles } = useStyles();
  const { t } = useTranslation();

  return (
    <BottomSheet
      closeLabel={t("configurations.integrations.close")}
      footer={
        <Button.Primary
          disabled={!vm.hasToken}
          fullWidth
          icon={vm.copied ? "check" : "content-copy"}
          label={t(
            vm.copied
              ? "configurations.integrations.copied"
              : "configurations.integrations.copyToken",
          )}
          onPress={vm.onCopy}
          size="lg"
          testID={tokenCreatedTestIds.copy}
        />
      }
      footerSecondary={
        <Button.Secondary
          fullWidth
          label={t("configurations.integrations.close")}
          onPress={vm.onClose}
          size="lg"
          testID={tokenCreatedTestIds.close}
        />
      }
      onClose={vm.onClose}
      presentation="inline"
      size="dialog"
      testID={tokenCreatedTestIds.sheet}
      title={t("configurations.integrations.createdTitle")}
      visible
    >
      <View style={styles.body}>
        <Callout testID={tokenCreatedTestIds.warning} tone="warning">
          <Text.Body value={t("configurations.integrations.created")} />
        </Callout>
        <Card
          padding="sm"
          testID={tokenCreatedTestIds.tokenBox}
          variant="raised"
        >
          <Text.Body
            monospace
            testID={tokenCreatedTestIds.token}
            value={vm.token}
          />
        </Card>
      </View>
    </BottomSheet>
  );
}

export default Wide;
