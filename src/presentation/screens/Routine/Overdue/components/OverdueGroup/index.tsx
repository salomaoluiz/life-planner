import { View } from "react-native";

import { Avatar, Card, Text } from "@components";
import { RoutineOverdueVM } from "@screens/Routine/Overdue/hooks";
import useStyles from "@screens/Routine/Overdue/styles";
import routineTestIds from "@screens/Routine/testIds";

import OverdueRow from "../OverdueRow";

export interface OverdueGroupProps {
  compact: boolean;
  group: RoutineOverdueVM["groups"][number];
  vm: RoutineOverdueVM;
}

const RADIUS = 18;

// Spec 179 FR 8: the people's card: the avatar (28 on the web, 26 on the phone), the name, the count (web) and the
// overdue items of that person, oldest first.
function OverdueGroup({ compact, group, vm }: OverdueGroupProps) {
  const { styles } = useStyles();

  return (
    <Card
      cornerRadius={RADIUS}
      padding="none"
      testID={routineTestIds.overdue.group(group.key)}
    >
      <View style={compact ? styles.groupBodyCompact : styles.groupBody}>
        <View style={compact ? styles.groupHeadCompact : styles.groupHead}>
          <Avatar
            diameter={compact ? 26 : 28}
            name={group.neutral ? "·" : group.name}
            neutral={group.neutral}
          />
          <View style={styles.column}>
            <Text.Heading
              accessibilityRole="header"
              size={compact ? 15 : 16}
              value={group.name}
              weight="800"
            />
          </View>
          {compact ? null : (
            <Text.Caption
              size={13}
              tone="secondary"
              value={group.count}
              weight="700"
            />
          )}
        </View>
        {group.rows.map((row) => (
          <OverdueRow compact={compact} key={row.key} row={row} vm={vm} />
        ))}
      </View>
    </Card>
  );
}

export default OverdueGroup;
