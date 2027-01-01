import { View } from "react-native";

import { AdaptiveViewProps, Screen } from "@components";
import SectionHeader from "@screens/Routine/Layout/components/SectionHeader";
import LedgerBlock from "@screens/Routine/Points/components/LedgerBlock";
import useStyles from "@screens/Routine/Points/styles";
import routineTestIds from "@screens/Routine/testIds";

import { PointsLedgerVM } from "../hooks";

const SCREEN_MAX_WIDTH = 1120;

// Web and tablet: the statement of the month in the centered column of the Points screen (the same block the wide
// Points screen shows on its right column).
function Wide({ vm }: AdaptiveViewProps<PointsLedgerVM>) {
  const { styles } = useStyles();
  const { subtitle, ...ledger } = vm;

  return (
    <Screen
      maxWidth={SCREEN_MAX_WIDTH}
      scroll
      testID={routineTestIds.points.ledgerScreen}
    >
      <View style={styles.screen}>
        <SectionHeader section="points" subtitle={subtitle} />
        <LedgerBlock compact={false} {...ledger} />
      </View>
    </Screen>
  );
}

export default Wide;
