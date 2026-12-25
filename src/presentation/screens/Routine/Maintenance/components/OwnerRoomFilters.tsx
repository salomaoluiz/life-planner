import { ScrollView, View } from "react-native";

import { Divider, RoomChip } from "@components";
import { useTranslation } from "@presentation/i18n";
import OwnerChips from "@screens/Routine/components/OwnerChips";
import routineTestIds from "@screens/Routine/testIds";

import { MaintenanceVM } from "../hooks";
import useStyles from "../styles";

export interface OwnerRoomFiltersProps {
  compact: boolean;
  vm: MaintenanceVM;
}

const ids = routineTestIds.maintenance;

// Spec 185 FR 20 (artboards "Web · Manutenção", "Celular · Manutenção"): the owner chips (only with more than one owner), a
// divider and the room chips ("All rooms", the rooms in use, "No room"). Both groups sit in wrapper views that carry the ids
// (the kit ids of a chip group are only prefixes); the phone row of rooms scrolls sideways.
function OwnerRoomFilters({ compact, vm }: OwnerRoomFiltersProps) {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const chips = vm.roomChips.map((chip) => (
    <RoomChip
      color={chip.dot}
      key={chip.id}
      label={chip.label}
      onPress={() => vm.onRoomChange(chip.id)}
      selected={vm.roomFilter === chip.id}
      size={compact ? "compact" : "filter"}
      testID={ids.roomChip(chip.id)}
    />
  ));

  return (
    <View style={styles.filters}>
      <OwnerChips
        chips={vm.ownerChips}
        onChange={vm.onOwnerChange}
        small={compact}
        testID={ids.ownerChips}
        value={vm.ownerFilter}
      />
      {vm.ownerChips.length > 0 && !compact ? (
        <View style={styles.divider}>
          <Divider vertical />
        </View>
      ) : null}
      {compact ? (
        <ScrollView
          accessibilityLabel={t("routines.maintenance.roomsFilterA11y")}
          horizontal
          nativeID={ids.roomChips}
          showsHorizontalScrollIndicator={false}
          testID={ids.roomChips}
        >
          <View style={styles.roomChipsCompact}>{chips}</View>
        </ScrollView>
      ) : (
        <View
          accessibilityLabel={t("routines.maintenance.roomsFilterA11y")}
          nativeID={ids.roomChips}
          style={styles.roomChips}
          testID={ids.roomChips}
        >
          {chips}
        </View>
      )}
    </View>
  );
}

export default OwnerRoomFilters;
