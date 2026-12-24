import { ScrollView, View } from "react-native";

import { Chip } from "@components";
import { RoutineTaskHistoryVM } from "@screens/Routine/TaskHistory/hooks";
import useStyles from "@screens/Routine/TaskHistory/styles";
import routineTestIds from "@screens/Routine/testIds";

export interface PeriodChipsProps {
  compact?: boolean;
  vm: RoutineTaskHistoryVM;
}

const ids = routineTestIds.history;

// The 30 days / 90 days / 12 months chips (ChipGroup's id is only a prefix, so the chips sit in a wrapper view with their own
// ids). A client choice, never remembered. The phone row scrolls sideways.
function PeriodChips({ compact, vm }: PeriodChipsProps) {
  const { styles } = useStyles();
  const model = vm.model;

  if (!model) {
    return null;
  }

  const chips = model.periods.map((period) => (
    <Chip
      key={period.key}
      label={period.label}
      onPress={() => vm.onPeriod(period.key)}
      selected={vm.period === period.key}
      strong
      testID={ids.period(period.key)}
      variant="ink"
    />
  ));

  if (compact) {
    return (
      <View testID={ids.periods}>
        <ScrollView
          contentContainerStyle={styles.chipsScroll}
          horizontal
          showsHorizontalScrollIndicator={false}
        >
          {chips}
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={styles.chips} testID={ids.periods}>
      {chips}
    </View>
  );
}

export default PeriodChips;
