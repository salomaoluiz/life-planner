import { StyleSheet, View } from "react-native";

import { Screen } from "@components";
import Activity from "@screens/Activity";
import SectionHeader from "@screens/Investment/Layout/components/SectionHeader";

const styles = StyleSheet.create({
  content: { flex: 1 },
});

// The Investments history is the shared Activity screen (spec 127) inside the same padded `Screen` and section header
// the Finance layout gives it; the investments layout is a bare Stack, so each section brings its own.
function InvestmentHistory() {
  return (
    <Screen testID="investment.history.screen">
      <SectionHeader section="history" />
      <View style={styles.content}>
        <Activity />
      </View>
    </Screen>
  );
}

export default InvestmentHistory;
