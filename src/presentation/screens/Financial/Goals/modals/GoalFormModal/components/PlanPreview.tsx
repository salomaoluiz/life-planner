import { View } from "react-native";

import { Text } from "@components";
import Skeleton from "@components/Skeleton";
import { GoalPreviewEntity } from "@domain/entities/financial/GoalEntity";
import { useTranslation } from "@presentation/i18n";
import {
  formatMoney,
  monthText,
  shortMonthText,
} from "@screens/Financial/Goals/models/goalFormat";

import useStyles from "../styles";
import testIds from "../testIds";

interface Props {
  languageTag: string;
  loading: boolean;
  name: string;
  preview?: GoalPreviewEntity;
}

// Spec 168 FR 11, 27 and the "Prévia do plano" panel of the form artboard: what already counts, what to save per
// month, the months to the deadline, what is missing, the month table and the note about the monthly item.
function PlanPreview({ languageTag, loading, name, preview }: Props) {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const first = preview?.plan[0];
  const last = preview?.plan[preview.plan.length - 1];

  return (
    <View style={styles.block} testID={testIds.preview}>
      <Text.Heading value={t("financial.goals.preview")} />
      {preview ? (
        <>
          <View style={styles.previewTiles}>
            <View style={styles.previewTile}>
              <Text.Caption
                tone="secondary"
                value={t("financial.goals.previewCounted")}
              />
              <Text.Heading value={formatMoney(preview.saved, languageTag)} />
            </View>
            <View style={styles.previewTile}>
              <Text.Caption
                tone="secondary"
                value={t("financial.goals.previewPerMonth")}
              />
              <Text.Heading
                tone="income"
                value={formatMoney(preview.neededThisMonth, languageTag)}
              />
            </View>
            <View style={styles.previewTile}>
              <Text.Caption
                tone="secondary"
                value={t("financial.goals.previewMonths")}
              />
              <Text.Heading
                value={t("financial.goals.previewMonthsValue", {
                  count: preview.monthsLeft,
                  from: first ? monthText(first.month, languageTag) : "",
                  to: last ? monthText(last.month, languageTag) : "",
                })}
              />
            </View>
            <View style={styles.previewTile}>
              <Text.Caption
                tone="secondary"
                value={t("financial.goals.previewLeft")}
              />
              <Text.Heading value={formatMoney(preview.left, languageTag)} />
            </View>
          </View>
          <View style={styles.previewRow}>
            <Text.Caption
              tone="secondary"
              value={t("financial.goals.detail.cols.month")}
            />
            <Text.Caption
              tone="secondary"
              value={t("financial.goals.detail.cols.save")}
            />
            <Text.Caption
              tone="secondary"
              value={t("financial.goals.detail.cols.end")}
            />
          </View>
          {preview.plan.map((row) => (
            <View key={row.month} style={styles.previewRow}>
              <Text.Caption value={shortMonthText(row.month, languageTag)} />
              <Text.BodyStrong value={formatMoney(row.amount, languageTag)} />
              <Text.Caption value={formatMoney(row.savedAfter, languageTag)} />
            </View>
          ))}
        </>
      ) : null}
      {!preview && loading ? (
        <Skeleton.ListItem testID="goal-preview-skeleton" />
      ) : null}
      <Text.Caption
        tone="secondary"
        value={t("financial.goals.previewNote", { name })}
      />
    </View>
  );
}

export type { Props as PlanPreviewProps };
export default PlanPreview;
