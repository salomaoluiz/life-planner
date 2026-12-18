import { View } from "react-native";

import { AmountText, Button, Callout, Card, Text } from "@components";
import { CurrencyCode } from "@domain/entities/financial/Currency";
import { useTranslation } from "@presentation/i18n";
import pluralKey from "@presentation/i18n/pluralKey";

import useStyles from "../styles";
import inboxScreenTestIds from "../testIds";

interface Props {
  count: number;
  currency: CurrencyCode;
  inTotal: number;
  onIntegrationsPress: () => void;
  outTotal: number;
}

// Spec 165 section 8 (artboard "Web · Tela Para lançar (2 colunas)"): the summary card and the iPhone/Integrations
// card of the right column (below the list on mobile).
function InboxSidebar({
  count,
  currency,
  inTotal,
  onIntegrationsPress,
  outTotal,
}: Props) {
  const { styles } = useStyles();
  const { t } = useTranslation();

  return (
    <View style={styles.sidebarStack}>
      <Card testID={inboxScreenTestIds.summary}>
        <View style={styles.sidebarStack}>
          <Text.Caption
            tone="secondary"
            value={t("financial.inbox.summary.title")}
          />
          <Text.Title
            testID={inboxScreenTestIds.summaryCount}
            value={t(pluralKey("financial.inbox.summary.items", count), {
              count,
            })}
          />
          <View style={styles.summaryRow}>
            <Text.Body
              tone="secondary"
              value={t("financial.inbox.summary.out")}
            />
            <AmountText
              currency={currency}
              testID={inboxScreenTestIds.summaryOut}
              tone="expense"
              value={outTotal}
            />
          </View>
          <View style={styles.summaryRow}>
            <Text.Body
              tone="secondary"
              value={t("financial.inbox.summary.in")}
            />
            <AmountText
              currency={currency}
              testID={inboxScreenTestIds.summaryIn}
              tone="income"
              value={inTotal}
            />
          </View>
          <Text.Caption
            tone="secondary"
            value={t("financial.inbox.summary.note")}
          />
        </View>
      </Card>
      <Callout testID={inboxScreenTestIds.iphone} tone="accent">
        <View style={styles.sidebarStack}>
          <Text.Heading value={t("financial.inbox.iphone.title")} />
          <Text.Caption
            tone="secondary"
            value={t("financial.inbox.iphone.body")}
          />
          <Button.Ghost
            inline
            label={t("financial.inbox.iphone.action")}
            onPress={onIntegrationsPress}
            testID={inboxScreenTestIds.iphoneAction}
          />
        </View>
      </Callout>
    </View>
  );
}

export default InboxSidebar;
