import { View } from "react-native";

import { Avatar, Card, Text } from "@components";
import { UnassignedUI } from "@screens/Routine/Balance/models/BalanceUIModel";
import useStyles, { PHONE, WEB } from "@screens/Routine/Balance/styles";
import routineTestIds from "@screens/Routine/testIds";

export interface UnassignedRowProps {
  compact: boolean;
  unassigned: UnassignedUI;
}

// "No fixed owner · N pts": the tasks of zero or several assignees, never split between people (dashed box).
function UnassignedRow({ compact, unassigned }: UnassignedRowProps) {
  const { styles } = useStyles();
  const text = [...unassigned.tasks, unassigned.hint].join(". ");

  return (
    <Card
      cornerRadius={compact ? PHONE.rowRadius : WEB.rowRadius}
      padding="sm"
      testID={routineTestIds.balance.unassigned}
      variant="dashed"
    >
      <View style={styles.unassignedRow}>
        {compact ? null : <Avatar size="sm" />}
        <View style={styles.fill}>
          <Text.BodyStrong value={unassigned.title} />
          <Text.Caption tone="secondary" value={text} />
        </View>
      </View>
    </Card>
  );
}

export default UnassignedRow;
