import { View } from "react-native";

import { Badge, ColorDot, Divider, Text } from "@components";
import { formatAmount } from "@components/AmountText/formatAmount";
import Touchable from "@components/Touchable";
import { DEFAULT_CURRENCY } from "@domain/entities/financial/Currency";
import { useLocaleTag, useTranslation } from "@presentation/i18n";
import UpcomingUIModel, {
  UpcomingRowUIModel,
} from "@screens/Financial/Inbox/models/UpcomingUIModel";
import useUpcomingColors from "@screens/Financial/utils/useUpcomingColors";

import useStyles from "../styles";
import upcomingModalTestIds from "../testIds";

interface Props {
  compact?: boolean;
  model: UpcomingUIModel;
  onRowPress: (row: UpcomingRowUIModel) => void;
}

// Spec 172 FR 11: the months with items, each with its total; a row opens its origin (never a record).
function UpcomingMonthList({ compact, model, onRowPress }: Props) {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const languageTag = useLocaleTag();
  const { colorOf } = useUpcomingColors();

  return (
    <View style={styles.list}>
      {model.groups.map((group) => (
        <View
          key={group.month}
          testID={upcomingModalTestIds.month(group.month)}
        >
          <View
            style={[styles.monthHeader, !compact && styles.monthHeaderWide]}
          >
            <Text.BodyStrong value={group.title} />
            <Text.BodyStrong
              value={formatAmount(group.total, languageTag, DEFAULT_CURRENCY)}
            />
          </View>
          <Divider />
          {group.rows.map((row) => (
            <Touchable
              accessibilityLabel={t("financial.inbox.upcoming.a11y.row", {
                description: row.description,
              })}
              accessibilityRole="button"
              key={row.key}
              onPress={() => onRowPress(row)}
              testID={upcomingModalTestIds.row(row.key)}
            >
              <View style={styles.row}>
                <ColorDot color={colorOf(row.source)} shape="circle" size={8} />
                {compact ? null : (
                  <View style={styles.dayText}>
                    <Text.Caption tone="secondary" value={row.dayText} />
                  </View>
                )}
                <View style={styles.rowText}>
                  <Text.Body numberOfLines={1} value={row.description} />
                  {compact ? (
                    <Text.Caption
                      tone="secondary"
                      value={`${row.dayMonthText} · ${t(row.sourceKey)}`}
                    />
                  ) : null}
                </View>
                {compact ? null : (
                  <Badge label={t(row.pillKey)} tone={row.tone} />
                )}
                <Text.BodyStrong
                  value={formatAmount(
                    row.amount,
                    languageTag,
                    DEFAULT_CURRENCY,
                  )}
                />
              </View>
            </Touchable>
          ))}
        </View>
      ))}
    </View>
  );
}

export default UpcomingMonthList;
