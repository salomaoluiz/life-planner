import { useState } from "react";
import { View } from "react-native";

import {
  AvatarStack,
  Badge,
  IconButton,
  RoomBadge,
  Text,
  Touchable,
} from "@components";
import { useTranslation } from "@presentation/i18n";
import ExpensePlanChip from "@screens/Routine/components/ExpensePlanChip";
import RoutineMenu from "@screens/Routine/components/RoutineMenu";
import StockLines from "@screens/Routine/components/StockLines";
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
  // Spec 182 FR 2: opens the history of the task (the entry stays in a read-only family: a read does not write).
  onViewHistory?: (id: string) => void;
  // Spec 185 FR 1: the room badge under the summary; none for a task with no room.
  room?: { dot: string; name: string };
}

// Spec 173 FR 23: the name, "frequency · time", and on the right who does it: "Any member" when nobody is assigned,
// avatars for one person, "Anyone" and avatars for several.
function TaskRow({
  alert,
  compact,
  model,
  onPress,
  onTurns,
  onViewHistory,
  room,
}: TaskRowProps) {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const [menuOpen, setMenuOpen] = useState(false);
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

  // Spec 182 FR 25: the streak chip (flame, from 2) and the 30 day rate chip; a ONCE task shows neither.
  const chips =
    model.streakChip || model.rateChip ? (
      <View style={styles.chips}>
        {model.streakChip ? (
          <Badge
            accessibilityLabel={model.streakChip.a11y}
            icon="fire"
            label={model.streakChip.label}
            size="chip"
            testID={routineTestIds.detail.streak(model.id)}
            tone="warning"
          />
        ) : null}
        {model.rateChip ? (
          <Badge
            accessibilityLabel={model.rateChip.a11y}
            label={model.rateChip.label}
            size="chip"
            testID={routineTestIds.detail.rate(model.id)}
            tone={model.rateChip.tone}
          />
        ) : null}
      </View>
    ) : null;

  // Spec 182 decision 7: "Edit task", "View history" and "Next 14 days" (the turns icon stays too).
  const menuItems = [
    ...(onPress
      ? [
          {
            key: "edit",
            label: t("routines.detail.task.edit"),
            onPress: () => onPress(model.id),
            testID: routineTestIds.detail.taskMenuEdit(model.id),
          },
        ]
      : []),
    ...(onViewHistory
      ? [
          {
            emphasis: true,
            icon: "calendar-month-outline",
            key: "history",
            label: t("routines.detail.task.viewHistory"),
            onPress: () => onViewHistory(model.id),
            testID: routineTestIds.detail.taskMenuHistory(model.id),
          },
        ]
      : []),
    ...(model.hasTurns && onTurns
      ? [
          {
            key: "turns",
            label: t("routines.turns.title"),
            onPress: () => onTurns(model.id),
            testID: routineTestIds.detail.taskMenuTurns(model.id),
          },
        ]
      : []),
  ];
  const menu =
    menuItems.length > 0 ? (
      <RoutineMenu
        anchor={
          <IconButton
            accessibilityLabel={t("routines.detail.task.menu")}
            cornerRadius={12}
            name="dots-horizontal"
            onPress={() => setMenuOpen(true)}
            size={18}
            testID={routineTestIds.detail.taskMenu(model.id)}
            variant="outlined"
          />
        }
        closeLabel={t("common.actions.close")}
        items={menuItems}
        onClose={() => setMenuOpen(false)}
        title={model.name}
        variant="task"
        visible={menuOpen}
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
          {room ? (
            <RoomBadge
              color={room.dot}
              label={room.name}
              size="tagCompact"
              testID={routineTestIds.taskRow.room(model.id)}
            />
          ) : null}
          <StockLines
            compact={compact}
            forecast
            items={model.stockItems}
            left
            mode={compact ? undefined : model.stockMode}
            taskId={model.id}
            testIDs={routineTestIds.detail}
            today={model.today}
          />
          <ExpensePlanChip
            compact={compact}
            plan={model.expensePlan}
            testID={routineTestIds.detail.expensePlanChip(model.id)}
          />
          {compact ? chip : null}
          {compact ? chips : null}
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
      {compact ? null : chips}
      {turns}
      {menu}
    </View>
  );
}

export default TaskRow;
