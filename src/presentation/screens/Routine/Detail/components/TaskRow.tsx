import { View } from "react-native";

import { AvatarStack, Text, Touchable } from "@components";
import { useTranslation } from "@presentation/i18n";
import routineTestIds from "@screens/Routine/testIds";

import TaskRowUIModel from "../models/TaskRowUIModel";
import useStyles from "../styles";

export interface TaskRowProps {
  compact: boolean;
  model: TaskRowUIModel;
  // Without it the row is not pressable (an archived routine or a read-only family).
  onPress?: (id: string) => void;
}

// Spec 173 FR 23: the name, "frequency · time", and on the right who does it: "Any member" when nobody is assigned,
// avatars for one person, "Anyone" and avatars for several.
function TaskRow({ compact, model, onPress }: TaskRowProps) {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const several = model.assigneeMode === "several";
  const summary =
    several && compact
      ? `${model.summary} · ${t("routines.detail.anyone")}`
      : model.summary;

  function renderAssignees() {
    if (model.assigneeMode === "any") {
      return (
        <Text.Caption tone="secondary" value={t("routines.detail.anyMember")} />
      );
    }

    if (model.people.length === 0) {
      return null;
    }

    return (
      <View style={styles.assignees}>
        {several && !compact ? (
          <Text.Caption value={t("routines.detail.anyone")} />
        ) : null}
        <AvatarStack
          accessibilityLabel={t("routines.detail.assignedTo", {
            names: model.people.map((person) => person.name).join(", "),
          })}
          people={model.people}
        />
      </View>
    );
  }

  return (
    <Touchable
      accessibilityLabel={model.name}
      accessibilityRole="button"
      disabled={!onPress}
      onPress={() => onPress?.(model.id)}
      style={styles.taskRow}
      testID={routineTestIds.detail.taskRow(model.id)}
    >
      <View style={styles.taskText}>
        <Text.BodyStrong numberOfLines={2} value={model.name} />
        <Text.Caption tone="secondary" value={summary} />
      </View>
      {renderAssignees()}
    </Touchable>
  );
}

export default TaskRow;
