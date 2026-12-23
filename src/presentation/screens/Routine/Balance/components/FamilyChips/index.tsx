import { View } from "react-native";

import { ChipGroup } from "@components";
import { useTranslation } from "@presentation/i18n";
import { FamilyChip } from "@screens/Routine/Balance/hooks";
import routineTestIds from "@screens/Routine/testIds";

export interface FamilyChipsProps {
  families: FamilyChip[];
  familyId?: string;
  onChange: (id: string) => void;
}

const ids = routineTestIds.balance;

// Spec 176 FR 13: the family of the split, only with two or more families; archived ones come last, read only. The
// kit chip id is a prefix, so the stable id is the wrapper view (`routines.balance.families`).
function FamilyChips(props: FamilyChipsProps) {
  const { t } = useTranslation();

  if (props.families.length < 2) {
    return null;
  }

  return (
    <View
      accessibilityLabel={t("routines.balance.familyChips")}
      testID={ids.families}
    >
      <ChipGroup
        layout="scroll"
        mode="single"
        onChange={props.onChange}
        options={props.families.map((family) => ({
          label: family.archived
            ? `${family.label} · ${t("routines.balance.readOnly")}`
            : family.label,
          solid: true,
          tall: true,
          testID: family.testID,
          value: family.value,
        }))}
        value={props.familyId}
      />
    </View>
  );
}

export default FamilyChips;
