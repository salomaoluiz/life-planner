import { View } from "react-native";

import { AmountText, Button, Card, ColorDot, Text } from "@components";
import { formatAmount } from "@components/AmountText/formatAmount";
import { DEFAULT_CURRENCY } from "@domain/entities/financial/Currency";
import { useLocaleTag, useTranslation } from "@presentation/i18n";
import useUpcomingColors from "@screens/Financial/utils/useUpcomingColors";

import UpcomingBars from "../modals/UpcomingInboxModal/components/UpcomingBars";
import useModalStyles from "../modals/UpcomingInboxModal/styles";
import UpcomingUIModel from "../models/UpcomingUIModel";
import useStyles from "../styles";
import inboxScreenTestIds from "../testIds";

interface Props {
  model: UpcomingUIModel;
  onOpen: () => void;
}

// Spec 172 FR 12 (artboard "Web · Tela Para lançar"): the "Next 12 months" card of the sidebar: total, range, 12 bars,
// the total of each origin type, the note about the projected balances and the "See month by month" button.
function UpcomingPanel({ model, onOpen }: Props) {
  const { styles } = useStyles();
  const { styles: modalStyles } = useModalStyles();
  const { t } = useTranslation();
  const languageTag = useLocaleTag();
  const { colorOf } = useUpcomingColors();

  return (
    <Card testID={inboxScreenTestIds.upcomingPanel}>
      <View style={styles.sidebarStack}>
        <Text.BodyStrong value={t("financial.inbox.upcoming.panelTitle")} />
        <AmountText
          currency={DEFAULT_CURRENCY}
          size="display"
          value={model.total}
        />
        <Text.Caption
          tone="secondary"
          value={t("financial.inbox.upcoming.rangeShort", {
            count: model.count,
            from: model.rangeFrom,
            to: model.rangeTo,
          })}
        />
        <UpcomingBars
          gap={4}
          height={84}
          model={model}
          testID={inboxScreenTestIds.upcomingPanelBars}
        />
        {model.legend.map((entry) => (
          <View key={entry.source} style={modalStyles.legendRow}>
            <View style={modalStyles.legendLabel}>
              <ColorDot color={colorOf(entry.source)} size={10} />
              <Text.Caption
                value={`${t(entry.textKey)}${
                  entry.estimated
                    ? ` (${t("financial.inbox.upcoming.estimated")})`
                    : ""
                }`}
              />
            </View>
            <Text.Caption
              value={formatAmount(entry.amount, languageTag, DEFAULT_CURRENCY)}
            />
          </View>
        ))}
        <Text.Caption
          tone="secondary"
          value={t("financial.inbox.upcoming.panelNote")}
        />
        <Button.Primary
          fullWidth
          label={t("financial.inbox.upcoming.seeMonths")}
          onPress={onOpen}
          testID={inboxScreenTestIds.upcomingPanelOpen}
        />
      </View>
    </Card>
  );
}

export default UpcomingPanel;
