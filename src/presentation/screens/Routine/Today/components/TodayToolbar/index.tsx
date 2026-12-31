import { View } from "react-native";

import { Chip, ChipGroup, SegmentedControl } from "@components";
import { useTranslation } from "@presentation/i18n";
import routineTestIds from "@screens/Routine/testIds";
import { OwnerChip } from "@screens/Routine/Today/hooks/useTodayViewModel";

import useStyles from "./styles";

export interface TodayToolbarProps {
  chips: OwnerChip[];
  group: "PERIOD" | "PERSON" | "ROOM";
  onGroupChange: (value: string) => void;
  onlyMine: boolean;
  onOnlyMineChange: () => void;
  onOwnerChange: (value: string) => void;
  ownerFilter: string;
}

const ids = routineTestIds.today;

// Spec 174 FR 20, 22, 23: the grouping (by period / by person), "Only mine" and, with more than one owner, the owner
// chips (wrapped in a View: the kit appends suffixes to the id of a ChipGroup).
function TodayToolbar(props: TodayToolbarProps) {
  const { styles } = useStyles();
  const { t } = useTranslation();

  return (
    <View style={styles.root}>
      <SegmentedControl
        accessibilityLabel={t("routines.today.groupA11y")}
        onChange={props.onGroupChange}
        options={[
          {
            label: t("routines.today.groupPeriod"),
            testID: ids.groupPeriod,
            value: "PERIOD",
          },
          {
            label: t("routines.today.groupPerson"),
            testID: ids.groupPerson,
            value: "PERSON",
          },
          {
            label: t("routines.today.groupRoom"),
            testID: ids.groupByRoom,
            value: "ROOM",
          },
        ]}
        value={props.group}
      />
      <Chip
        label={t("routines.today.onlyMine")}
        onPress={props.onOnlyMineChange}
        selected={props.onlyMine}
        testID={ids.onlyMine}
      />
      {props.chips.length > 0 ? (
        <>
          <View style={styles.spacer} />
          <View style={styles.chips} testID={ids.ownerChips}>
            <ChipGroup
              label={t("routines.list.chips")}
              layout="scroll"
              mode="single"
              onChange={props.onOwnerChange}
              options={props.chips.map((chip) => ({
                label: chip.label,
                testID: chip.testID,
                value: chip.value,
              }))}
              value={props.ownerFilter}
            />
          </View>
        </>
      ) : null}
    </View>
  );
}

export default TodayToolbar;
