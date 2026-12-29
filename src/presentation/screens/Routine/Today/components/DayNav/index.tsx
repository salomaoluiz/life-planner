import { View } from "react-native";

import { Button, DateChip, IconButton } from "@components";
import { useTranslation } from "@presentation/i18n";
import routineTestIds from "@screens/Routine/testIds";

import useStyles from "./styles";

export interface DayNavProps {
  canGoNext: boolean;
  canGoPrev: boolean;
  dateLabel: string;
  isToday: boolean;
  onBackToToday: () => void;
  onNext: () => void;
  onPrev: () => void;
}

const ids = routineTestIds.today;

// Spec 174 FR 26: the arrows and the date chip (7 days back, 7 ahead), and "Back to today" away from today.
function DayNav(props: DayNavProps) {
  const { styles } = useStyles();
  const { t } = useTranslation();

  return (
    <View style={styles.root}>
      {props.isToday ? null : (
        <Button.Ghost
          inline
          label={t("routines.today.backToToday")}
          onPress={props.onBackToToday}
          testID={ids.backToToday}
        />
      )}
      <IconButton
        accessibilityLabel={t("routines.today.dayPrev")}
        disabled={!props.canGoPrev}
        name="chevron-left"
        onPress={props.onPrev}
        testID={ids.dayPrev}
        variant="raised"
      />
      <DateChip
        accessibilityLabel={t("routines.today.dayChip", {
          date: props.dateLabel,
        })}
        label={props.dateLabel}
        testID={ids.dayChip}
      />
      <IconButton
        accessibilityLabel={t("routines.today.dayNext")}
        disabled={!props.canGoNext}
        name="chevron-right"
        onPress={props.onNext}
        testID={ids.dayNext}
        variant="raised"
      />
    </View>
  );
}

export default DayNav;
