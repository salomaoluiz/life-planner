import { memo, useState } from "react";
import { View } from "react-native";

import InboxItemDTO from "@application/dto/financial/InboxItemDTO";
import {
  AmountText,
  Badge,
  BottomSheet,
  Button,
  IconTile,
  ListItem,
  Menu,
  Text,
} from "@components";
import { IconButton } from "@components/Icon";
import { useTranslation } from "@presentation/i18n";
import { InboxRowUIModel } from "@screens/Home/models/InboxUIModel";

import useStyles from "./styles";

interface Props {
  onDiscard: (item: InboxItemDTO) => void;
  onRecord: (item: InboxItemDTO) => void;
  // An archived family is read-only: the row shows no action.
  readOnly?: boolean;
  row: InboxRowUIModel;
  wide: boolean;
}

// Spec 166 FR 15/18: an open "To record" item as a row of its day (dashed ring, pill) with the Record / Discard menu:
// a popover on the wide layout, a bottom sheet on the compact one. A preview: it never moves the net of the day.
function InboxRow({ onDiscard, onRecord, readOnly, row, wide }: Props) {
  const { t } = useTranslation();
  const { styles } = useStyles();
  const [open, setOpen] = useState(false);
  const testID = `financial.transactions.inboxRow.${row.id}`;
  const subtitle = [row.dateText, row.tokenName ?? row.detailText]
    .filter(Boolean)
    .join(" · ");

  function close() {
    setOpen(false);
  }
  function record() {
    close();
    onRecord(row.value);
  }
  function discard() {
    close();
    onDiscard(row.value);
  }

  const trigger = readOnly ? null : (
    <IconButton
      accessibilityLabel={t("financial.inbox.menuA11y")}
      name="dots-horizontal"
      onPress={() => setOpen(true)}
      testID={`${testID}-menu`}
      variant="raised"
    />
  );
  const items = (
    <>
      <ListItem
        divider
        inset
        onPress={record}
        testID={`${testID}-record`}
        title={t("financial.inbox.actionSheet.record")}
      />
      <ListItem
        inset
        onPress={discard}
        testID={`${testID}-discard`}
        title={t("financial.inbox.actionSheet.discard")}
      />
    </>
  );

  return (
    <>
      <ListItem
        divider
        inset
        leading={<IconTile dashed name={row.icon} tone="warning" />}
        meta={
          <Badge
            label={t("financial.inbox.pill")}
            testID={`${testID}-pill`}
            tone="warning"
          />
        }
        onPress={readOnly ? undefined : () => setOpen(true)}
        subtitle={subtitle}
        testID={testID}
        title={row.description}
        trailing={
          <View style={styles.trailing}>
            <AmountText
              currency={row.currency}
              size="body"
              type={row.amountType}
              value={row.amount}
            />
            {wide && trigger ? (
              <Menu anchor={trigger} onDismiss={close} visible={open}>
                {items}
              </Menu>
            ) : null}
          </View>
        }
      />
      {!wide && !readOnly ? (
        <BottomSheet
          closeLabel={t("financial.inbox.actionSheet.cancel")}
          onClose={close}
          size="dialog"
          testID={`${testID}-sheet`}
          title={row.description}
          visible={open}
        >
          <View style={styles.sheet}>
            <Text.Caption tone="secondary" value={subtitle} />
            <AmountText
              currency={row.currency}
              size="body"
              type={row.amountType}
              value={row.amount}
            />
            <Button.Primary
              fullWidth
              label={t("financial.inbox.actionSheet.record")}
              onPress={record}
              testID={`${testID}-record`}
            />
            <Button.Secondary
              fullWidth
              label={t("financial.inbox.actionSheet.discard")}
              onPress={discard}
              testID={`${testID}-discard`}
            />
            <Button.Ghost
              fullWidth
              label={t("financial.inbox.actionSheet.cancel")}
              onPress={close}
              testID={`${testID}-cancel`}
            />
          </View>
        </BottomSheet>
      ) : null}
    </>
  );
}

export default memo(InboxRow);
