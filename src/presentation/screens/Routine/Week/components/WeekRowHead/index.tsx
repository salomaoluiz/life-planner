import { View } from "react-native";

import { Avatar, Text } from "@components";
import { WeekRowUI } from "@screens/Routine/Week/models/RoutineWeekUIModel";
import useStyles from "@screens/Routine/Week/styles";

export interface WeekRowHeadProps {
  row: WeekRowUI;
}

const AVATAR = 32;

// The person cell of a row: the avatar (a gray "·" for "No fixed owner"), the name and the hint.
function WeekRowHead({ row }: WeekRowHeadProps) {
  const { styles } = useStyles();
  const unassigned = row.kind === "UNASSIGNED";

  return (
    <View style={styles.person}>
      <Avatar
        diameter={AVATAR}
        name={unassigned ? "·" : row.name}
        neutral={unassigned}
      />
      <View style={styles.personText}>
        <Text.BodyStrong
          numberOfLines={1}
          size={14}
          value={row.name}
          weight="800"
        />
        {row.hint ? (
          <Text.Caption
            numberOfLines={2}
            size={11}
            tone="secondary"
            value={row.hint}
            weight="700"
          />
        ) : null}
      </View>
    </View>
  );
}

export default WeekRowHead;
