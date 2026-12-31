import { ScrollView, View } from "react-native";

import { Chip } from "@components";
import { useTranslation } from "@presentation/i18n";
import { RoutineSummaryVM } from "@screens/Routine/Summary/hooks";
import styles from "@screens/Routine/Summary/styles";
import routineTestIds from "@screens/Routine/testIds";

export interface OwnerChipsProps {
  compact?: boolean;
  vm: RoutineSummaryVM;
}

const ids = routineTestIds.summary;

// FR 2: "All", each family and "Personal", only with more than one owner. The kit chip id is a prefix, so the stable id is the
// wrapper view; the chip is the dark `ink` chip of the artboards (36 px high, 13/800).
function OwnerChips({ compact, vm }: OwnerChipsProps) {
  const { t } = useTranslation();

  if (vm.chips.length === 0) {
    return null;
  }

  const chips = vm.chips.map((chip) => (
    <Chip
      key={chip.value}
      label={chip.label}
      onPress={() => vm.onOwner(chip.value)}
      selected={vm.ownerValue === chip.value}
      strong
      testID={chip.testID}
      variant="ink"
    />
  ));

  return (
    <View
      accessibilityLabel={t("routines.summary.owners")}
      nativeID={ids.owners}
      testID={ids.owners}
    >
      {compact ? (
        <ScrollView
          contentContainerStyle={styles.chipsScroll}
          horizontal
          showsHorizontalScrollIndicator={false}
        >
          {chips}
        </ScrollView>
      ) : (
        <View style={styles.chips}>{chips}</View>
      )}
    </View>
  );
}

export default OwnerChips;
