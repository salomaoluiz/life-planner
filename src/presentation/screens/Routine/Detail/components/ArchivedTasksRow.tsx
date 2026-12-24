import { View } from "react-native";

import { Button, Icon, Text, Touchable } from "@components";
import { useKitTheme } from "@components/utils/useKitTheme";
import { ArchivedRoutineTask } from "@domain/entities/routine/RoutineEntities";
import { useLocaleTag, useTranslation } from "@presentation/i18n";
import { formatMonthDay } from "@screens/Routine/models/routineSummary";
import routineTestIds from "@screens/Routine/testIds";

import useStyles from "../styles";

export interface ArchivedTasksRowProps {
  expanded: boolean;
  onReactivate?: (id: string) => void;
  onToggle: () => void;
  // Spec 182 FR 2: "View history" next to "Reactivate" (a read: it stays on a read-only routine).
  onViewHistory?: (id: string) => void;
  tasks: ArchivedRoutineTask[];
}

// Spec 173 FR 23: the collapsed "Archived · M" row; expanded, each task with "since <date>" and "Reactivate".
function ArchivedTasksRow(props: ArchivedTasksRowProps) {
  const { styles } = useStyles();
  const { colors, sizes } = useKitTheme();
  const { t } = useTranslation();
  const languageTag = useLocaleTag();
  const ids = routineTestIds.detail;

  // Spec 182 FR 25: "Archived on 30 Nov · streak frozen at 3 · 75% in the 30 days before archiving" (a ONCE task has no
  // numbers: the plain "since" line).
  function caption(task: ArchivedRoutineTask): string {
    const date = formatMonthDay(task.archivedAt.slice(0, 10), languageTag);

    return task.history
      ? t("routines.detail.archived.frozen", {
          date,
          rate: task.history.rate30 === null ? "—" : `${task.history.rate30}%`,
          streak: task.history.streak,
        })
      : t("routines.detail.since", { date });
  }

  return (
    <View>
      <Touchable
        accessibilityLabel={t("routines.detail.archivedRow", {
          count: props.tasks.length,
        })}
        accessibilityRole="button"
        onPress={props.onToggle}
        selected={props.expanded}
        style={styles.archivedHeader}
        testID={ids.archivedRow}
      >
        <View style={styles.taskText}>
          <Text.BodyStrong
            tone="secondary"
            value={t("routines.detail.archivedRow", {
              count: props.tasks.length,
            })}
          />
        </View>
        <Icon
          color={colors.textSecondary}
          name={props.expanded ? "chevron-up" : "chevron-down"}
          size={sizes.iconMd}
        />
      </Touchable>
      {props.expanded
        ? props.tasks.map((task) => (
            <View
              key={task.id}
              style={styles.archivedRow}
              testID={ids.archivedTask(task.id)}
            >
              <View style={styles.taskText}>
                <Text.Body tone="secondary" value={task.name} />
                <Text.Caption tone="secondary" value={caption(task)} />
              </View>
              {props.onViewHistory ? (
                <Button.Secondary
                  label={t("routines.detail.archived.history")}
                  onPress={() => props.onViewHistory?.(task.id)}
                  size="row"
                  strong
                  testID={ids.archivedHistory(task.id)}
                />
              ) : null}
              {props.onReactivate ? (
                <Button.Ghost
                  inline
                  label={t("routines.detail.reactivateTask")}
                  onPress={() => props.onReactivate?.(task.id)}
                  testID={ids.reactivateTask(task.id)}
                />
              ) : null}
            </View>
          ))
        : null}
    </View>
  );
}

export default ArchivedTasksRow;
