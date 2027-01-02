import { View } from "react-native";

import { Badge, Button, Card, ProgressBar, Text } from "@components";
import { useTranslation } from "@presentation/i18n";
import { PointsGoalUI } from "@screens/Routine/Points/models/PointsUIModel";
import useStyles, { PHONE, WEB } from "@screens/Routine/Points/styles";
import routineTestIds from "@screens/Routine/testIds";

export interface GoalCardProps {
  compact: boolean;
  goal: null | PointsGoalUI;
  onEdit: () => void;
  readOnly: boolean;
}

const ids = routineTestIds.points;

// Spec 189 FR 18, 19: "Meta da família do mês": the reward, "X de Y", the bar, what is missing (or "Goal reached") and
// "Edit goal" / "Set the family goal". Reached: the green chip; the bar stays full.
function GoalCard({ compact, goal, onEdit, readOnly }: GoalCardProps) {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const edit = readOnly ? null : (
    <Button.Outline
      label={t(goal ? "routines.points.goal.edit" : "routines.points.goal.set")}
      onPress={onEdit}
      size="card"
      strong
      testID={ids.goalEdit}
    />
  );

  return (
    <Card
      cornerRadius={compact ? PHONE.cardRadius : WEB.cardRadius}
      padding={compact ? "sm" : "md"}
      testID={ids.goal}
      tone={goal?.reached ? "income" : undefined}
    >
      <View style={styles.goal}>
        <View style={styles.goalHead}>
          <View style={styles.fill}>
            <Text.Heading
              size={compact ? 14 : 15}
              value={
                goal
                  ? `${t("routines.points.goal.title")} · ${goal.rewardText}`
                  : t("routines.points.goal.title")
              }
              weight="800"
            />
          </View>
          {goal ? <GoalTotal goal={goal} /> : null}
        </View>
        {goal ? (
          <>
            <ProgressBar
              accessibilityLabel={t("routines.points.goal.bar")}
              progress={goal.ratio}
              tone={goal.reached ? "income" : "accent"}
            />
            <Text.Caption
              size={12}
              tone="secondary"
              value={goal.statusText}
              weight="700"
            />
          </>
        ) : (
          <Text.Caption
            size={12}
            tone="secondary"
            value={t("routines.points.goal.empty")}
            weight="700"
          />
        )}
        {edit ? <View style={styles.actionRow}>{edit}</View> : null}
      </View>
    </Card>
  );
}

// "1,240 of 1,500": a green chip once the goal was reached, plain text before.
function GoalTotal({ goal }: { goal: PointsGoalUI }) {
  return goal.reached ? (
    <Badge label={goal.title} tone="income" variant="soft" />
  ) : (
    <Text.Caption size={13} value={goal.title} weight="800" />
  );
}

export default GoalCard;
