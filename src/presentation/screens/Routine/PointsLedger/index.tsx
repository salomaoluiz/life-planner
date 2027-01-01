import { View } from "react-native";

import { Screen } from "@components";
import SectionHeader from "@screens/Routine/Layout/components/SectionHeader";
import LedgerBlock from "@screens/Routine/Points/components/LedgerBlock";
import useStyles from "@screens/Routine/Points/styles";
import routineTestIds from "@screens/Routine/testIds";

import usePointsLedgerViewModel from "./hooks/usePointsLedgerViewModel";

// Spec 189 FR 21: the statement screen of the phone (`/routines/points/ledger`).
function PointsLedger() {
  const { styles } = useStyles();
  const { subtitle, ...ledger } = usePointsLedgerViewModel();

  return (
    <Screen scroll testID={routineTestIds.points.ledgerScreen}>
      <View style={styles.screen}>
        <SectionHeader section="points" subtitle={subtitle} />
        <LedgerBlock compact {...ledger} />
      </View>
    </Screen>
  );
}

export default PointsLedger;
