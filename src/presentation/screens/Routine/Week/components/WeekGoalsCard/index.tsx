import { View } from "react-native";

import { Avatar, Card, ProgressBar, Text } from "@components";
import { useTranslation } from "@presentation/i18n";
import routineTestIds from "@screens/Routine/testIds";
import { WeekRowUI } from "@screens/Routine/Week/models/RoutineWeekUIModel";
import useStyles from "@screens/Routine/Week/styles";

export interface WeekGoalsCardProps {
  rows: WeekRowUI[];
}

const AVATAR = 26;
const CARD_RADIUS = 16;

// Spec 178 FR 19: "This week · no fixed day": every goal of the visible rows, with its person, a 60 x 6 bar and the count.
function WeekGoalsCard({ rows }: WeekGoalsCardProps) {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const goals = rows.flatMap((row) => row.goals.map((goal) => ({ goal, row })));

  if (goals.length === 0) {
    return null;
  }

  return (
    <Card cornerRadius={CARD_RADIUS} padding="none">
      <View style={styles.cardBody}>
        <Text.Caption
          size={11}
          tone="secondary"
          value={t("routines.week.thisWeekBandFull").toUpperCase()}
          weight="800"
        />
        {goals.map(({ goal, row }) => (
          <View
            key={goal.key}
            style={styles.cardRow}
            testID={routineTestIds.week.goal(goal.taskId)}
          >
            <Avatar
              diameter={AVATAR}
              name={row.kind === "UNASSIGNED" ? "·" : row.name}
              neutral={row.kind === "UNASSIGNED"}
            />
            <View style={styles.fill}>
              <Text.BodyStrong
                numberOfLines={1}
                size={13}
                value={goal.missedLabel ?? goal.label}
                weight="800"
              />
            </View>
            <View style={styles.goalBar}>
              <ProgressBar
                accessibilityLabel={goal.count}
                progress={goal.progress}
                thin
              />
            </View>
            <View style={styles.goalCount}>
              <Text.BodyStrong
                align="right"
                size={13}
                tabular
                value={goal.count}
                weight="800"
              />
            </View>
          </View>
        ))}
      </View>
    </Card>
  );
}

export default WeekGoalsCard;
