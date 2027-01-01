import { View } from "react-native";

import { AdaptiveViewProps, Screen } from "@components";
import SectionHeader from "@screens/Routine/Layout/components/SectionHeader";
import LedgerBlock from "@screens/Routine/Points/components/LedgerBlock";
import useStyles from "@screens/Routine/Points/styles";
import routineTestIds from "@screens/Routine/testIds";

import { PointsLedgerVM } from "../hooks";

const SCREEN_MAX_WIDTH = 1120;

// Web and tablet: the "Seu extrato" block of the artboard "Web · Pontos" (heading, month arrows, date | title and
// detail | signed points rows in a card) on its own, in a readable 640 column. Deliberate deviations: the card radius is
// the app token (18), not 16, and there is no artboard for the standalone route.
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
        <View style={styles.ledgerColumn}>
          <LedgerBlock compact={false} {...ledger} />
        </View>
      </View>
    </Screen>
  );
}

export default Wide;
