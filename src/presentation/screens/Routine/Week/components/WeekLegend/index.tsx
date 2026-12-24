import { View } from "react-native";

import { Text } from "@components";
import { useTranslation } from "@presentation/i18n";
import routineTestIds from "@screens/Routine/testIds";
import useStyles from "@screens/Routine/Week/styles";

// "● Done · ● Skipped · ○ Pending · ● Overdue · ⨯ Missed": the symbol and the word, never the color alone.
function WeekLegend() {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const keys = [
    { label: `● ${t("routines.week.legend.done")}`, tone: "income" as const },
    {
      label: `● ${t("routines.week.legend.skipped")}`,
      tone: "secondary" as const,
    },
    {
      label: `○ ${t("routines.week.legend.pending")}`,
      tone: "secondary" as const,
    },
    {
      label: `● ${t("routines.week.legend.overdue")}`,
      tone: "expense" as const,
    },
    {
      id: routineTestIds.week.legendMissed,
      label: `⨯ ${t("routines.week.legend.missed")}`,
      tone: "secondary" as const,
    },
  ];

  return (
    <View style={styles.legend} testID={routineTestIds.week.legend}>
      {keys.map((key) => (
        <Text.Caption
          key={key.label}
          size={12}
          testID={key.id}
          tone={key.tone}
          value={key.label}
          weight="700"
        />
      ))}
    </View>
  );
}

export default WeekLegend;
