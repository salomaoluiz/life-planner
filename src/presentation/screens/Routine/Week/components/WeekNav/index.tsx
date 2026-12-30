import { View } from "react-native";

import { Button, IconButton, Text } from "@components";
import { useTranslation } from "@presentation/i18n";
import routineTestIds from "@screens/Routine/testIds";
import useStyles from "@screens/Routine/Week/styles";

export interface WeekNavProps {
  canNext: boolean;
  canPrev: boolean;
  // The phone nav: the arrows are filled with the page color and the label fills the row; no "Today" button.
  compact: boolean;
  isCurrent: boolean;
  label: string;
  onCurrent: () => void;
  onNext: () => void;
  onPrev: () => void;
}

const ids = routineTestIds.week;
const ARROW_RADIUS = 12;

// Spec 178 FR 1: the arrows and the label of the week (26 back, 26 ahead) and "Today".
function WeekNav(props: WeekNavProps) {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const variant = props.compact ? "soft" : "outlined";

  return (
    <View style={props.compact ? styles.weekNavCompact : styles.weekNav}>
      <IconButton
        accessibilityLabel={t("routines.week.previousWeek")}
        cornerRadius={ARROW_RADIUS}
        disabled={!props.canPrev}
        name="chevron-left"
        onPress={props.onPrev}
        testID={ids.prev}
        variant={variant}
      />
      <View style={props.compact ? styles.fill : styles.weekLabel}>
        <Text.BodyStrong
          align="center"
          size={props.compact ? 14 : 15}
          testID={ids.label}
          value={props.label}
          weight="800"
        />
      </View>
      <IconButton
        accessibilityLabel={t("routines.week.nextWeek")}
        cornerRadius={ARROW_RADIUS}
        disabled={!props.canNext}
        name="chevron-right"
        onPress={props.onNext}
        testID={ids.next}
        variant={variant}
      />
      {props.compact || props.isCurrent ? null : (
        <Button.Ghost
          label={t("routines.week.today")}
          onPress={props.onCurrent}
          size="detail"
          strong
          testID={ids.current}
        />
      )}
    </View>
  );
}

export default WeekNav;
