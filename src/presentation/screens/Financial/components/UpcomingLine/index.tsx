import { View } from "react-native";

import { Badge, Card, ColorDot, Divider, Icon, Text } from "@components";
import { formatAmount } from "@components/AmountText/formatAmount";
import Touchable from "@components/Touchable";
import { useKitTheme } from "@components/utils/useKitTheme";
import { DEFAULT_CURRENCY } from "@domain/entities/financial/Currency";
import { UpcomingInboxSource } from "@domain/entities/financial/FinancialInboxUpcomingEntity";
import { useLocaleTag, useTranslation } from "@presentation/i18n";
import { OriginLine } from "@screens/Financial/Inbox/models/originLine";
import useUpcomingColors from "@screens/Financial/utils/useUpcomingColors";

import useStyles from "./styles";

interface Props {
  line: OriginLine;
  onPress: () => void;
  source: UpcomingInboxSource;
  testID: string;
}

// Spec 172 FR 8: "+12 upcoming" under an origin card, with the range and amount, a mini strip of one dot per month
// and a chevron. A reinvestment says "estimated" and shows no strip. Tap opens the "Next 12 months" modal.
function UpcomingLine({ line, onPress, source, testID }: Props) {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const languageTag = useLocaleTag();
  const { colors } = useKitTheme();
  const { colorOf } = useUpcomingColors();

  if (line.count <= 0) {
    return null;
  }

  const amount = formatAmount(line.amount, languageTag, DEFAULT_CURRENCY);
  const estimated = source === "REINVESTMENT";
  const range = estimated
    ? `${t("financial.inbox.upcoming.line.reinvestment")} · ${amount}`
    : t("financial.inbox.upcoming.range", {
        amount,
        from: line.from ?? "",
        to: line.to ?? "",
      });

  return (
    <View>
      <Divider />
      <Touchable
        accessibilityLabel={t("financial.inbox.upcoming.a11y.line", {
          count: line.count,
        })}
        accessibilityRole="button"
        onPress={onPress}
        testID={testID}
      >
        <Card padding="sm" variant="raised">
          <View style={styles.line}>
            <Text.BodyStrong
              value={t("financial.inbox.upcoming.more", { count: line.count })}
            />
            {estimated ? (
              <Badge
                label={t("financial.inbox.upcoming.estimated")}
                tone="warning"
              />
            ) : null}
            <Text.Caption tone="secondary" value={range} />
            <View style={styles.spacer} />
            {estimated ? null : (
              <View style={styles.strip}>
                {Array.from({ length: line.dots }, (_, index) => (
                  <ColorDot color={colorOf(source)} key={index} size={6} />
                ))}
              </View>
            )}
            <Icon color={colors.textSecondary} name="chevron-right" size={18} />
          </View>
        </Card>
      </Touchable>
    </View>
  );
}

export default UpcomingLine;
