import { View } from "react-native";

import { Button, Text } from "@components";
import { formatAmount } from "@components/AmountText/formatAmount";
import { IconButton } from "@components/Icon";
import { DEFAULT_CURRENCY } from "@domain/entities/financial/Currency";
import { useLocaleTag, useTranslation } from "@presentation/i18n";

import { InboxVM } from "../hooks";
import useStyles from "../styles";
import inboxScreenTestIds from "../testIds";

interface Props {
  compact?: boolean;
  vm: InboxVM;
}

// Spec 165 section 8 + spec 172 FR 12: the screen subtitle and, at the right, the "Next 12 months" button (outlined with
// a calendar icon on wide, a 44 px icon button on compact). Compact also tells how much is forecast.
function InboxHeader({ compact, vm }: Props) {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const languageTag = useLocaleTag();
  const { upcoming } = vm;

  return (
    <View style={styles.header}>
      <View style={styles.headerText}>
        <Text.Body
          tone="secondary"
          value={t("financial.inbox.screenSubtitle")}
        />
        {compact && upcoming && !upcoming.isEmpty ? (
          <Text.Caption
            tone="secondary"
            value={t("financial.inbox.upcoming.summaryLine", {
              amount: formatAmount(
                upcoming.total,
                languageTag,
                DEFAULT_CURRENCY,
              ),
              count: upcoming.count,
              month: upcoming.rangeTo,
            })}
          />
        ) : null}
      </View>
      {compact ? (
        <IconButton
          accessibilityLabel={t("financial.inbox.upcoming.button")}
          name="calendar-month-outline"
          onPress={() => vm.onOpenUpcoming()}
          testID={inboxScreenTestIds.upcomingButton}
          variant="raised"
        />
      ) : (
        <Button.Secondary
          icon="calendar-month-outline"
          label={t("financial.inbox.upcoming.button")}
          onPress={() => vm.onOpenUpcoming()}
          testID={inboxScreenTestIds.upcomingButton}
        />
      )}
    </View>
  );
}

export default InboxHeader;
