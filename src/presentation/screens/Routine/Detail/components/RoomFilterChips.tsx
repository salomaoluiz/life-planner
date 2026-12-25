import { ScrollView, View } from "react-native";

import { RoomChip } from "@components";
import { useTranslation } from "@presentation/i18n";
import routineTestIds from "@screens/Routine/testIds";

import useStyles from "../styles";

export interface RoomFilterChipsProps {
  chips: { dot: null | string; id: string; label: string }[];
  compact: boolean;
  onChange: (id: string) => void;
  value: string;
}

const ids = routineTestIds.detail;

// Spec 185 FR 6: the room filter above the task list (only when a task has a room): a wrapper view carries the id (the kit
// ids are only prefixes); the phone row scrolls sideways.
function RoomFilterChips({
  chips,
  compact,
  onChange,
  value,
}: RoomFilterChipsProps) {
  const { styles } = useStyles();
  const { t } = useTranslation();

  if (chips.length === 0) {
    return null;
  }

  const items = chips.map((chip) => (
    <RoomChip
      color={chip.dot}
      key={chip.id}
      label={chip.label}
      onPress={() => onChange(chip.id)}
      selected={value === chip.id}
      size={compact ? "compact" : "filter"}
      testID={ids.roomFilterChip(chip.id)}
    />
  ));

  return (
    <View
      accessibilityLabel={t("routines.detail.roomFilter")}
      nativeID={ids.roomFilter}
      style={styles.roomFilter}
      testID={ids.roomFilter}
    >
      {compact ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.roomFilterRow}>{items}</View>
        </ScrollView>
      ) : (
        <View style={styles.roomFilterRowWrap}>{items}</View>
      )}
    </View>
  );
}

export default RoomFilterChips;
