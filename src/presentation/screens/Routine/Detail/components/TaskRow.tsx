import { View } from "react-native";

import { AvatarStack, Badge, IconButton, Text, Touchable } from "@components";
import { useTranslation } from "@presentation/i18n";
import routineTestIds from "@screens/Routine/testIds";

import TaskRowUIModel from "../models/TaskRowUIModel";
import useStyles from "../styles";

export interface TaskRowProps {
  // Spec 179: "<name> did not do the last N times" under the task (a family task with a turn alert).
  alert?: string;
  compact: boolean;
  model: TaskRowUIModel;
  // Without it the row is not pressable (an archived routine or a read-only family).
  onPress?: (id: string) => void;
  // Spec 177 FR 23: opens the "Next 14 days" list of the task.
  onTurns?: (id: string) => void;
}

// Spec 173 FR 23: the name, "frequency · time", and on the right who does it: "Any member" when nobody is assigned,
// avatars for one person, "Anyone" and avatars for several.
function TaskRow({ alert, compact, model, onPress, onTurns }: TaskRowProps) {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const several = model.assigneeMode === "several";
  const summary =
    several && compact
      ? `${model.summary} · ${t("routines.detail.anyone")}`
      : model.summary;

  // Spec 175 FR 17: the turn chip and the members in order replace the assignees; on the phone the chip goes under the
  // summary so the row keeps its width.
  const chip = model.turnChip ? (
    <Badge
      label={model.turnChip}
      testID={routineTestIds.detail.turn(model.id)}
      tone="accent"
    />
  ) : null;

  function renderAssignees() {
    if (model.assigneeMode === "rotation") {
      return (
        <View style={styles.assignees}>
          {compact ? null : chip}
          <AvatarStack
            accessibilityLabel={t("routines.detail.assignedTo", {
              names: model.rotationPeople
                .map((person) => person.name)
                .join(", "),
            })}
            people={model.rotationPeople}
          />
        </View>
      );
    }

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

  const turns =
    model.hasTurns && onTurns ? (
      <IconButton
        accessibilityLabel={t("routines.turns.open", { name: model.name })}
        name="calendar-clock"
        onPress={() => onTurns(model.id)}
        testID={routineTestIds.detail.turns(model.id)}
        variant="plain"
      />
    ) : null;

  return (
    <View style={styles.taskLine}>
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
          <Text.Caption tone="secondary">
            {summary}
            {model.weightText ? (
              <>
                {" · "}
                <Text.Caption
                  testID={routineTestIds.detail.weight(model.id)}
                  tone="secondary"
                  value={model.weightText}
                />
              </>
            ) : null}
          </Text.Caption>
          {compact ? chip : null}
          {alert ? (
            <Badge
              icon="exclamation-thick"
              label={alert}
              size="note"
              testID={routineTestIds.detail.alert(model.id)}
              tone="warning"
            />
          ) : null}
        </View>
        {renderAssignees()}
      </Touchable>
      {turns}
    </View>
  );
}

export default TaskRow;
