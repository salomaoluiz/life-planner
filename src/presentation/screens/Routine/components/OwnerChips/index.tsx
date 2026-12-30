import { View } from "react-native";

import { ChipGroup } from "@components";

export interface OwnerChip {
  label: string;
  testID: string;
  value: string;
}

export interface OwnerChipsProps {
  chips: OwnerChip[];
  onChange: (value: string) => void;
  // 32 px chips on the phone, 36 px on the web.
  small?: boolean;
  // The id of the wrapper View (the kit appends suffixes to the id of a ChipGroup).
  testID: string;
  value: string;
}

// Specs 178 and 179: the owner chips (only with more than one owner), inside a wrapper View that carries the id.
function OwnerChips(props: OwnerChipsProps) {
  if (props.chips.length === 0) {
    return null;
  }

  return (
    <View testID={props.testID}>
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
