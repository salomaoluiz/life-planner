import { StyleSheet, View } from "react-native";

import { Card, Text } from "@components";
import { useKitTheme } from "@components/utils/useKitTheme";
import { useLocaleTag, useTranslation } from "@presentation/i18n";
import routineTestIds from "@screens/Routine/testIds";

export interface TaskLoadBoxProps {
  // The phone box is the compact one of the artboard (padding 12/14, radius 14, gap 4).
  compact: boolean;
  load: {
    count: number;
    mine: null | { assigneeId: string; mean: number; points: number };
    mineIsSelf: boolean;
    mineName: string;
    mode: "ANY" | "ASSIGNEES" | "ROTATION";
    ownerNames: string[];
    perMonth: boolean;
    points: number;
  };
  weight: number;
}

const ids = routineTestIds.taskForm;

// Spec 176 FR 11: "Task load": the points of the task, who keeps it and (with one assignee) their planned load.
function TaskLoadBox({ compact, load, weight }: TaskLoadBoxProps) {
  const { t } = useTranslation();
  const localeTag = useLocaleTag();
  const { spacing } = useKitTheme();
  const styles = StyleSheet.create({
    bigRow: { alignItems: "baseline", flexDirection: "row", gap: spacing.xs },
    lines: { gap: spacing.xxs },
    root: { gap: compact ? spacing.xxs : spacing.sm },
  });
  function number(value: number) {
    return new Intl.NumberFormat(localeTag, {
      maximumFractionDigits: 1,
    }).format(value);
  }
  const sentence = load.perMonth
    ? t("routines.tasks.form.load.perMonth", { points: load.points })
    : t("routines.tasks.form.load.perWeek", {
        count: load.count,
        points: load.points,
        weight,
      });
  const rest = load.perMonth
    ? t("routines.tasks.form.load.perMonthRest")
    : t("routines.tasks.form.load.perWeekRest", { count: load.count, weight });
  const who = {
    ANY: t("routines.tasks.form.load.any"),
    ASSIGNEES: load.ownerNames.join(", "),
    ROTATION: t("routines.tasks.form.load.rotation"),
  }[load.mode];
  const owner = t("routines.tasks.form.load.owner", { who });
  const mine = load.mine
    ? t(
        load.mineIsSelf
          ? "routines.tasks.form.load.yours"
          : "routines.tasks.form.load.theirs",
        {
          mean: number(load.mine.mean),
          name: load.mineName,
          points: load.mine.points,
        },
      )
    : null;
  const lines = (
    <View style={styles.lines}>
      <Text.Caption tone="secondary" value={owner} />
      {mine ? <Text.Caption tone="secondary" value={mine} /> : null}
    </View>
  );

  if (compact) {
    return (
      <Card cornerRadius={14} padding="sm" testID={ids.load} variant="raised">
        <View style={styles.root}>
          <Text.BodyStrong testID={ids.loadPoints} value={sentence} />
          {lines}
        </View>
      </Card>
    );
  }

  return (
    <Card cornerRadius={16} padding="md" testID={ids.load}>
      <View style={styles.root}>
        <Text.BodyStrong value={t("routines.tasks.form.load.title")} />
        <View style={styles.bigRow}>
          <Text.Display
            testID={ids.loadPoints}
            tone="accent"
            value={String(load.points)}
          />
          <Text.Body tone="secondary" value={rest} />
        </View>
        {lines}
      </View>
    </Card>
  );
}

export default TaskLoadBox;
