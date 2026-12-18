import { useState } from "react";
import { View } from "react-native";

import { Button, Callout, Card, Text, useSheetLayout } from "@components";
import { useTranslation } from "@presentation/i18n";

import useStyles from "../styles";
import createTokenTestIds from "../testIds";

function HelpBodyContent() {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const requestSample = [
    `${t("configurations.integrations.help.method")} ${t("configurations.integrations.help.sampleUrl")}`,
    t("configurations.integrations.help.authHeader"),
    t("configurations.integrations.help.body"),
  ].join("\n");

  return (
    <>
      <Card padding="sm" testID={createTokenTestIds.helpCode} variant="raised">
        <Text.Caption monospace value={requestSample} />
      </Card>
      <View style={styles.helpSteps}>
        <Text.Caption
          value={`1. ${t("configurations.integrations.help.step1")}`}
        />
        <Text.Caption
          value={`2. ${t("configurations.integrations.help.step2")}`}
        />
        <View style={styles.helpFields}>
          <Text.Caption
            tone="secondary"
            value={t("configurations.integrations.help.field.description")}
          />
          <Text.Caption
            tone="secondary"
            value={t("configurations.integrations.help.field.amount")}
          />
          <Text.Caption
            tone="secondary"
            value={t("configurations.integrations.help.field.source")}
          />
          <Text.Caption
            tone="secondary"
            value={t("configurations.integrations.help.field.date")}
          />
        </View>
        <Text.Caption
          value={`3. ${t("configurations.integrations.help.step3")}`}
        />
        <Text.Caption
          value={`4. ${t("configurations.integrations.help.step4")}`}
        />
        <Text.Caption
          tone="secondary"
          value={t("configurations.integrations.help.field.kind")}
        />
        <Text.Caption
          tone="secondary"
          value={t("configurations.integrations.vpnNote")}
        />
      </View>
    </>
  );
}

// Spec 165 F5 / modal layout rule: the "How to use it" panel is the right column on web/tablet and collapsed
// behind the toggle on the phone (compact sheet).
function HelpPanel() {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const { columns } = useSheetLayout();
  const [open, setOpen] = useState(false);

  if (columns === 1) {
    return (
      <View style={styles.helpToggle}>
        <Button.Secondary
          fullWidth
          icon={open ? "chevron-up" : "chevron-down"}
          label={t("configurations.integrations.help.title")}
          onPress={() => setOpen((value) => !value)}
          testID={createTokenTestIds.helpToggle}
        />
        {open ? (
          <Callout testID={createTokenTestIds.help} tone="accent">
            <View style={styles.helpBody}>
              <HelpBodyContent />
            </View>
          </Callout>
        ) : null}
      </View>
    );
  }

  return (
    <Callout testID={createTokenTestIds.help} tone="accent">
      <View style={styles.helpBody}>
        <Text.BodyStrong value={t("configurations.integrations.help.title")} />
        <HelpBodyContent />
      </View>
    </Callout>
  );
}

export default HelpPanel;
