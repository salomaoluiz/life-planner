import { View } from "react-native";

import { ChipGroup } from "@components";
import { OverdueChipUI } from "@screens/Routine/Overdue/hooks";
import routineTestIds from "@screens/Routine/testIds";

export interface PersonChipsProps {
  chips: OverdueChipUI[];
  onChange: (value: string) => void;
  // 32 px chips on the phone, 36 px on the web.
  small?: boolean;
  value: string;
}

// Spec 179 FR 13: "All · N", "Mine · N", one per person and "No fixed owner · N", inside a wrapper View that carries
// the id (the kit appends suffixes to the id of a ChipGroup).
function PersonChips(props: PersonChipsProps) {
  return (
    <View testID={routineTestIds.overdue.chips}>
      <ChipGroup
        layout="scroll"
        mode="single"
        onChange={props.onChange}
        options={props.chips.map((chip) => ({
          label: chip.label,
          testID: chip.testID,
          value: chip.value,
          variant: "ink" as const,
        }))}
        small={props.small}
        value={props.value}
      />
    </View>
  );
}

export default PersonChips;
