import { View } from "react-native";

import InboxItemDTO from "@application/dto/financial/InboxItemDTO";
import {
  AmountText,
  Badge,
  Button,
  IconTile,
  ListItem,
  Text,
} from "@components";
import { useTranslation } from "@presentation/i18n";
import pluralKey from "@presentation/i18n/pluralKey";

import { InboxItemUIModel } from "../models/InboxUIModel";
import useStyles from "../styles";
import inboxScreenTestIds from "../testIds";

interface Props {
  compact?: boolean;
  onDiscard: (item: InboxItemDTO) => void;
  onRecord: (item: InboxItemDTO) => void;
  row: InboxItemUIModel;
}

// Spec 165 FR 34 / section 8: one open item with its source chip, description, date, suggested source or raw text,
// missing-FX note, colored amount and the Record / Discard actions (hidden for an archived family).
function InboxItemRow({ compact, onDiscard, onRecord, row }: Props) {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const chipLabel =
    row.chipText ?? t(row.chipKey ?? "financial.inbox.source.api");
  const meta = (
    <View style={styles.meta}>
      <Badge
        label={chipLabel}
        testID={inboxScreenTestIds.chip(row.id)}
        tone={row.sourceTone}
      />
      {row.missingFxCount > 0 ? (
        <Text.Caption
          testID={inboxScreenTestIds.missingFx(row.id)}
          tone="warning"
          value={t(pluralKey("financial.inbox.missingFx", row.missingFxCount), {
            count: row.missingFxCount,
          })}
        />
      ) : null}
    </View>
  );

  if (compact) {
    return (
      <View style={styles.compactItem} testID={inboxScreenTestIds.row(row.id)}>
        <View style={styles.compactTop}>
          <IconTile color={row.iconColor} name={row.icon} tone={row.tone} />
          <View style={styles.rowText}>
            <Text.BodyStrong numberOfLines={1} value={row.description} />
            <Text.Caption
              numberOfLines={1}
              tone="secondary"
              value={row.subtitle}
            />
            {meta}
          </View>
          <AmountText
            currency={row.currency}
            size="body"
            type={row.amountType}
            value={row.amount}
          />
        </View>
        {row.readOnly ? null : (
          <View style={styles.actions}>
            <Button.Primary
              label={t("financial.inbox.record")}
              onPress={() => onRecord(row.value)}
              style={styles.flexButton}
              testID={inboxScreenTestIds.record(row.id)}
            />
            <Button.Secondary
              label={t(row.discardKey)}
              onPress={() => onDiscard(row.value)}
              style={styles.flexButton}
              testID={inboxScreenTestIds.discard(row.id)}
            />
          </View>
        )}
      </View>
    );
  }

  return (
    <ListItem
      leading={
        <IconTile color={row.iconColor} name={row.icon} tone={row.tone} />
      }
      meta={meta}
      subtitle={row.subtitle}
      testID={inboxScreenTestIds.row(row.id)}
      title={row.description}
      trailing={
        <View style={styles.trailing}>
          <View style={styles.trailingAmount}>
            <AmountText
              currency={row.currency}
              size="body"
              type={row.amountType}
              value={row.amount}
            />
          </View>
          {row.readOnly ? null : (
            <View style={styles.actions}>
              <Button.Primary
                label={t("financial.inbox.record")}
                onPress={() => onRecord(row.value)}
                testID={inboxScreenTestIds.record(row.id)}
              />
              <Button.Secondary
                label={t(row.discardKey)}
                onPress={() => onDiscard(row.value)}
                testID={inboxScreenTestIds.discard(row.id)}
              />
            </View>
          )}
        </View>
      }
    />
  );
}

export default InboxItemRow;
