import { View } from "react-native";

import { ChipGroup } from "@components";
import routineTestIds from "@screens/Routine/testIds";
import { WeekOwnerChip } from "@screens/Routine/Week/hooks/useRoutineWeekViewModel";

export interface OwnerChipsProps {
  chips: WeekOwnerChip[];
  onChange: (value: string) => void;
  // 32 px chips on the phone, 36 px on the web.
  small?: boolean;
  value: string;
}

// Spec 178 FR 2: the owner chips (only with more than one owner), inside a wrapper View that carries the id (the kit
// appends suffixes to the id of a ChipGroup).
function OwnerChips(props: OwnerChipsProps) {
  if (props.chips.length === 0) {
    return null;
  }

  return (
    <View testID={routineTestIds.week.owners}>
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

export default OwnerChips;
