import { View } from "react-native";

import { Badge, Button, Card, Text } from "@components";
import { useTranslation } from "@presentation/i18n";

import TokenUIModel from "../models/TokenUIModel";
import useStyles from "../styles";
import integrationsTestIds from "../testIds";

interface Props {
  compact: boolean;
  onRevoke: (id: string) => void;
  token: TokenUIModel;
}

// Spec 165 FR 22 / section 8: one token card (name, state pill, prefix, scope, owner, last use, expiry, the
// "No access" reason and Revoke). Two columns wide by the screen grid; the card itself stacks its fields.
function TokenCard({ compact, onRevoke, token }: Props) {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const owner =
    token.ownerText ??
    t(token.ownerKey ?? "configurations.integrations.ownerUnavailable");
  const lastUse =
    token.lastUsedText ?? t("configurations.integrations.expiryOption.NEVER");
  const expiry =
    token.expiresAtText && token.expiryLabelKey
      ? t("configurations.integrations.expiresUntil", {
          date: token.expiresAtText,
          label: t(token.expiryLabelKey),
        })
      : t("configurations.integrations.expiryOption.NEVER");
  const scope = t(token.scopeLabelKey);
  const revokeButton = (
    <View style={styles.cardActions}>
      <Button.Destructive
        label={t("configurations.integrations.revoke")}
        onPress={() => onRevoke(token.id)}
        testID={integrationsTestIds.revoke(token.id)}
      />
    </View>
  );
  const reason = token.noAccessReasonKey ? (
    <Text.Caption
      testID={integrationsTestIds.noAccess(token.id)}
      tone="warning"
      value={t(token.noAccessReasonKey)}
    />
  ) : null;

  if (compact) {
    return (
      <Card padding="sm" testID={integrationsTestIds.token(token.id)}>
        <View style={styles.cardBody}>
          <View style={styles.cardTop}>
            <View style={styles.name}>
              <Text.Heading
                numberOfLines={1}
                testID={`${integrationsTestIds.token(token.id)}.name`}
                value={token.name}
              />
            </View>
            <Badge
              label={t(token.stateLabelKey)}
              testID={integrationsTestIds.state(token.id)}
              tone={token.stateTone}
            />
          </View>
          <Text.Caption tone="secondary" value={`${scope} · ${owner}`} />
          <View style={styles.compactMeta}>
            <Text.Caption
              tone="secondary"
              value={`${t("configurations.integrations.lastUse")}: ${lastUse} · `}
            />
            <Text.Caption
              monospace
              testID={integrationsTestIds.prefix(token.id)}
              tone="secondary"
              value={token.prefixText}
            />
          </View>
          <Text.Caption
            tone="secondary"
            value={`${t("configurations.integrations.expiry")}: ${expiry}`}
          />
          {reason}
          {revokeButton}
        </View>
      </Card>
    );
  }

  return (
    <Card testID={integrationsTestIds.token(token.id)}>
      <View style={styles.cardBody}>
        <View style={styles.cardTop}>
          <View style={styles.name}>
            <Text.Heading numberOfLines={1} value={token.name} />
          </View>
          <Badge
            label={t(token.stateLabelKey)}
            testID={integrationsTestIds.state(token.id)}
            tone={token.stateTone}
          />
        </View>
        <Text.Caption
          monospace
          testID={integrationsTestIds.prefix(token.id)}
          tone="secondary"
          value={token.prefixText}
        />
        <View style={styles.fields}>
          <View style={styles.field}>
            <Text.Caption
              tone="secondary"
              value={t("configurations.integrations.scopeLabel")}
            />
            <Text.Body value={scope} />
          </View>
          <View style={styles.field}>
            <Text.Caption
              tone="secondary"
              value={t("configurations.integrations.itemsGoTo")}
            />
            <Text.Body value={owner} />
          </View>
          <View style={styles.field}>
            <Text.Caption
              tone="secondary"
              value={t("configurations.integrations.lastUse")}
            />
            <Text.Body value={lastUse} />
          </View>
          <View style={styles.field}>
            <Text.Caption
              tone="secondary"
              value={t("configurations.integrations.expiry")}
            />
            <Text.Body value={expiry} />
          </View>
        </View>
        {reason}
        {revokeButton}
      </View>
    </Card>
  );
}

export default TokenCard;
