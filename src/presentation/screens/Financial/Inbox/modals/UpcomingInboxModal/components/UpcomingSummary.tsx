import { ScrollView, View } from "react-native";

import { AmountText, ColorDot, SurfaceBlock, Text } from "@components";
import { formatAmount } from "@components/AmountText/formatAmount";
import { DEFAULT_CURRENCY } from "@domain/entities/financial/Currency";
import { useLocaleTag, useTranslation } from "@presentation/i18n";
import UpcomingUIModel from "@screens/Financial/Inbox/models/UpcomingUIModel";
import useUpcomingColors from "@screens/Financial/utils/useUpcomingColors";

import useStyles from "../styles";
import upcomingModalTestIds from "../testIds";
import UpcomingBars from "./UpcomingBars";

interface Props {
  model: UpcomingUIModel;
}

// Spec 172 FR 11: the summary column of the wide modal: total, count, bars, legend by origin type and the note.
function UpcomingSummary({ model }: Props) {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const languageTag = useLocaleTag();
  const { colorOf } = useUpcomingColors();
  const { text, textKey } = model.summaryLabel;
  const filterText = text ?? (textKey ? t(textKey) : "");

  return (
    <ScrollView showsVerticalScrollIndicator={false} style={styles.summary}>
      <SurfaceBlock
        gap={14}
        testID={upcomingModalTestIds.summary}
        variant="dialogAside"
      >
        <Text.Caption
          tone="secondary"
          value={t("financial.inbox.upcoming.summary", {
            filter: filterText,
          })}
        />
        <AmountText
          currency={DEFAULT_CURRENCY}
          size="display"
          value={model.total}
        />
        <Text.Caption
          tone="secondary"
          value={t("financial.inbox.upcoming.count", { count: model.count })}
        />
        <UpcomingBars
          gap={5}
          height={120}
          model={model}
          testID={`${upcomingModalTestIds.summary}-bars`}
        />
        <View style={styles.summaryStackPlain}>
          {model.legend.map((entry) => (
            <View key={entry.source} style={styles.legendRow}>
              <View style={styles.legendLabel}>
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
                value={formatAmount(
                  entry.amount,
                  languageTag,
                  DEFAULT_CURRENCY,
                )}
              />
            </View>
          ))}
        </View>
        <View style={styles.summaryNote}>
          <Text.Caption
            tone="secondary"
            value={t("financial.inbox.upcoming.note")}
          />
        </View>
        {model.fxMissingCount > 0 ? (
          <Text.Caption
            testID={upcomingModalTestIds.fxMissing}
            tone="warning"
            value={t("financial.inbox.upcoming.fxMissing", {
              count: model.fxMissingCount,
            })}
          />
        ) : null}
      </SurfaceBlock>
    </ScrollView>
  );
}

export default UpcomingSummary;
