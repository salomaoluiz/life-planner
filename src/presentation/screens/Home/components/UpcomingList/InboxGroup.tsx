import { useState } from "react";
import { View } from "react-native";

import InboxItemDTO from "@application/dto/financial/InboxItemDTO";
import {
  AmountText,
  Badge,
  BottomSheet,
  Button,
  Callout,
  IconTile,
  ListItem,
  ReadOnlyNotice,
  Text,
} from "@components";
import { useTranslation } from "@presentation/i18n";
import { TranslationKeys } from "@presentation/i18n/types";
import inboxTestIds from "@screens/Financial/utils/inboxTestIds";
import InboxGroupUIModel, {
  InboxRowUIModel,
} from "@screens/Home/models/InboxUIModel";
import homeTestIds from "@screens/Home/testIds";

import useStyles from "./styles";

interface Props {
  group: InboxGroupUIModel;
  onDiscard: (item: InboxItemDTO) => void;
  onRecord: (item: InboxItemDTO) => void;
  onSeeAll: () => void;
  readOnly?: boolean;
  wide: boolean;
}

// Spec 165 FR 33: the "To record · N" group at the top of the Home upcoming card: up to 3 rows, Record and
// Discard on web, a small action sheet on compact, "See all (N)" above 3 and a read-only state for an archived family.
function InboxGroup({
  group,
  onDiscard,
  onRecord,
  onSeeAll,
  readOnly,
  wide,
}: Props) {
  const { t } = useTranslation();
  const { styles } = useStyles();
  const [selected, setSelected] = useState<InboxRowUIModel>();

  function closeSheet() {
    setSelected(undefined);
  }

  function renderTrailing(row: InboxRowUIModel) {
    return (
      <View style={styles.trailing}>
        <AmountText
          currency={row.currency}
          size="body"
          type={row.amountType}
          value={row.amount}
        />
        {wide && !readOnly ? (
          <View style={styles.actions}>
            <Button.Primary
              label={t("financial.inbox.record")}
              onPress={() => onRecord(row.value)}
              testID={inboxTestIds.itemRecord(row.id)}
            />
            <Button.Secondary
              label={t(row.discardKey)}
              onPress={() => onDiscard(row.value)}
              testID={inboxTestIds.itemDiscard(row.id)}
            />
          </View>
        ) : null}
      </View>
    );
  }

  return (
    <>
      <Callout testID={homeTestIds.financeUpcomingInboxGroup} tone="warning">
        <View style={styles.inboxHeader}>
          <Text.Caption
            tone="warning"
            value={`${t("financial.inbox.title")} · ${group.count}`}
          />
          <Text.Caption
            tone="secondary"
            value={t("financial.inbox.groupHint")}
          />
        </View>
        {readOnly ? (
          <ReadOnlyNotice
            message={t("financial.inbox.readOnly")}
            testID={inboxTestIds.readOnlyNotice}
          />
        ) : null}
        {group.rows.map((row) => (
          <ListItem
            divider
            inset
            key={row.id}
            leading={
              <IconTile color={row.iconColor} name={row.icon} tone={row.tone} />
            }
            meta={
              <Badge
                label={t("financial.inbox.pill")}
                testID={`${inboxTestIds.item(row.id)}-pill`}
                tone="warning"
              />
            }
            onPress={wide || readOnly ? undefined : () => setSelected(row)}
            subtitle={subtitleOf(row, t)}
            testID={inboxTestIds.item(row.id)}
            title={row.description}
            trailing={renderTrailing(row)}
          />
        ))}
        {group.hasMore ? (
          <View style={styles.inboxSeeAll}>
            <Button.Ghost
              inline
              label={t("financial.inbox.seeAll", { count: group.count })}
              onPress={onSeeAll}
              testID={inboxTestIds.seeAll}
            />
          </View>
        ) : null}
      </Callout>
      {selected ? (
        <BottomSheet
          closeLabel={t("financial.inbox.actionSheet.cancel")}
          onClose={closeSheet}
          size="dialog"
          testID={inboxTestIds.sheet}
          title={selected.description}
          visible
        >
          <View style={styles.sheet}>
            <Text.Caption tone="secondary" value={subtitleOf(selected, t)} />
            <AmountText
              currency={selected.currency}
              size="body"
              type={selected.amountType}
              value={selected.amount}
            />
            <Button.Primary
              fullWidth
              label={t("financial.inbox.record")}
              onPress={() => {
                const item = selected.value;

                closeSheet();
                onRecord(item);
              }}
              testID={inboxTestIds.itemRecord(selected.id)}
            />
            <Button.Secondary
              fullWidth
              label={t(selected.discardKey)}
              onPress={() => {
                const item = selected.value;

                closeSheet();
                onDiscard(item);
              }}
              testID={inboxTestIds.itemDiscard(selected.id)}
            />
            <Button.Ghost
              fullWidth
              label={t("financial.inbox.actionSheet.cancel")}
              onPress={closeSheet}
              testID={`${inboxTestIds.sheet}-cancel`}
            />
          </View>
        </BottomSheet>
      ) : null}
    </>
  );
}

function subtitleOf(row: InboxRowUIModel, t: (key: TranslationKeys) => string) {
  const parts = [row.dateText];

  if (row.tokenName) {
    parts.push(row.tokenName);
  }
  if (row.detailText && row.detailText !== row.tokenName) {
    parts.push(row.detailText);
  }
  if (parts.length === 1 && !row.tokenName && !row.detailText) {
    parts.push(t(row.sourceKey));
  }

  return parts.join(" · ");
}

export default InboxGroup;
