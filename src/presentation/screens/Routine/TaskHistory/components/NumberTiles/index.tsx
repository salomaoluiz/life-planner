import { View } from "react-native";

import { NumberTile } from "@components";
import { RoutineTaskHistoryVM } from "@screens/Routine/TaskHistory/hooks";
import useStyles from "@screens/Routine/TaskHistory/styles";
import routineTestIds from "@screens/Routine/testIds";

export interface NumberTilesProps {
  compact?: boolean;
  vm: RoutineTaskHistoryVM;
}

const ids = routineTestIds.history;

// Streak, record, completion and the counts of the period: four tiles in a row (web) or a 2x2 grid (phone).
function NumberTiles({ compact, vm }: NumberTilesProps) {
  const { styles } = useStyles();
  const model = vm.model;

  if (!model || !model.hasStats) {
    return null;
  }

  const slot = compact ? styles.tileCompact : styles.tileWeb;
  const streak = (
    <View key="streak" style={slot}>
      <NumberTile
        caption={model.streak.caption}
        compact={compact}
        icon="fire"
        testID={ids.streak}
        title={model.streak.title}
        tone="warning"
        value={model.streak.value}
      />
    </View>
  );
  const record = (
    <View key="record" style={slot}>
      <NumberTile
        caption={model.record.caption}
        compact={compact}
        testID={ids.record}
        title={model.record.title}
        tone={compact ? "surface" : "muted"}
        value={model.record.value}
      />
    </View>
  );
  const rate = (
    <View key="rate" style={slot}>
      <NumberTile
        caption={model.rate.caption}
        compact={compact}
        testID={ids.rate}
        title={model.rate.title}
        tone="income"
        value={model.rate.value}
      />
    </View>
  );
  const counts = (
    <View key="counts" style={slot}>
      <NumberTile
        compact={compact}
        rows={model.counts}
        testID={ids.counts}
        title={model.countsTitle}
        tone={compact ? "surface" : "muted"}
      />
    </View>
  );

  if (compact) {
    return (
      <View style={styles.tilesColumn}>
        <View style={styles.tilesRow}>
          {streak}
          {record}
        </View>
        <View style={styles.tilesRow}>
          {rate}
          {counts}
        </View>
      </View>
    );
  }

  return (
    <View style={styles.tilesGrid}>
      {streak}
      {record}
      {rate}
      {counts}
    </View>
  );
}

export default NumberTiles;
