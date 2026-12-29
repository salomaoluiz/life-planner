import { View } from "react-native";

import { Chip, IconButton, Text } from "@components";
import { useTranslation } from "@presentation/i18n";
import useStyles from "@screens/Routine/Balance/styles";
import routineTestIds from "@screens/Routine/testIds";

export interface WeekNavProps {
  canNext: boolean;
  canPrev: boolean;
  // The phone says "21 a 27 dez · esta semana" in one label; the web has the "This week" chip.
  compact: boolean;
  isCurrent: boolean;
  label: string;
  onCurrent: () => void;
  onNext: () => void;
  onPrev: () => void;
}

const ids = routineTestIds.balance;
const ARROW_RADIUS = 12;

// Spec 176 FR 13: the arrows and the label of the week (26 weeks back, 26 ahead) and the way back to this week.
function WeekNav(props: WeekNavProps) {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const label =
    props.compact && props.isCurrent
      ? t("routines.balance.thisWeekSuffix", { range: props.label })
      : props.label;

  return (
    <View style={styles.weekNav}>
      <IconButton
        accessibilityLabel={t("routines.balance.week.prev")}
        cornerRadius={ARROW_RADIUS}
        disabled={!props.canPrev}
        name="chevron-left"
        onPress={props.onPrev}
        testID={ids.week.prev}
        variant="outlined"
      />
      <View style={props.compact ? styles.fill : styles.weekLabel}>
        <Text.BodyStrong align="center" testID={ids.week.label} value={label} />
      </View>
      <IconButton
        accessibilityLabel={t("routines.balance.week.next")}
        cornerRadius={ARROW_RADIUS}
        disabled={!props.canNext}
        name="chevron-right"
        onPress={props.onNext}
        testID={ids.week.next}
        variant="outlined"
      />
      {props.isCurrent || props.compact ? null : (
        <Chip
          label={t("routines.balance.thisWeek")}
          onPress={props.onCurrent}
          selected
          small
          testID={ids.week.current}
        />
      )}
    </View>
  );
}

export default WeekNav;
