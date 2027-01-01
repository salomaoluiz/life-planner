import { View } from "react-native";

import { Badge, ProgressBar, Text, TintLink, Touchable } from "@components";
import { RoutinesHomeSectionUIModel } from "@screens/Home/models/RoutinesHomeSectionUIModel";
import homeTestIds from "@screens/Home/testIds";

import useStyles from "./styles";

export interface RoutineHomeLinesProps {
  // The group labels ("Week", "Needs you") exist only on the two-column web card.
  groupLabels?: { needsYou: string; week: string };
  onOverdue: () => void;
  onPoints: (familyId?: string) => void;
  onRequests: () => void;
  onWeek: () => void;
  // The phone line says "Week: Gym"; the web line sits under the "Week" label and says "Gym".
  phone: boolean;
  section: RoutinesHomeSectionUIModel;
}

// Spec 181 FR 12: week goal lines (at most 2 and a "+N"), the overdue line and the swap request line, each a full-width
// row that opens its screen. Draws nothing when there is no line.
function RoutineHomeLines(props: RoutineHomeLinesProps) {
  const { styles } = useStyles();
  const { groupLabels, phone, section } = props;
  const hasWeek = section.weekLines.length > 0;
  const hasPoints =
    section.points.goals.length > 0 || !!section.points.requests;
  const hasNeeds = !!section.needsYou.overdue || !!section.needsYou.requests;

  if (!hasWeek && !hasNeeds && !hasPoints) {
    return null;
  }

  const week = hasWeek ? (
    <View style={groupLabels ? styles.group : styles.lines}>
      {groupLabels ? (
        <Text.Overline tone="secondary" value={groupLabels.week} weight="800" />
      ) : null}
      {section.weekLines.map((line) => (
        <TintLink
          compact={phone}
          key={line.taskId}
          label={phone ? line.label : line.name}
          leading={
            line.dotTint ? { kind: "dot", tint: line.dotTint } : undefined
          }
          onPress={props.onWeek}
          testID={homeTestIds.routinesWeek(line.taskId)}
          tone="neutral"
          trailing={line.count}
        />
      ))}
      {section.weekMore ? (
        <TintLink
          chevron
          compact={phone}
          label={section.weekMore}
          onPress={props.onWeek}
          testID={homeTestIds.routinesWeekMore}
          tone="neutral"
        />
      ) : null}
    </View>
  ) : null;
  const needs = hasNeeds ? (
    <View
      style={[
        groupLabels ? styles.group : styles.lines,
        groupLabels && hasWeek ? styles.groupSecond : undefined,
      ]}
    >
      {groupLabels ? (
        <Text.Overline
          tone="secondary"
          value={groupLabels.needsYou}
          weight="800"
        />
      ) : null}
      {section.needsYou.overdue ? (
        <TintLink
          chevron
          compact={phone}
          label={section.needsYou.overdue}
          leading={phone ? undefined : { kind: "icon", name: "clock-outline" }}
          onPress={props.onOverdue}
          testID={homeTestIds.routinesOverdue}
          tone="warning"
        />
      ) : null}
      {section.needsYou.requests ? (
        <TintLink
          chevron
          compact={phone}
          label={section.needsYou.requests}
          leading={
            phone ? undefined : { kind: "icon", name: "swap-horizontal" }
          }
          onPress={props.onRequests}
          testID={homeTestIds.routinesRequests}
          tone="accent"
        />
      ) : null}
    </View>
  ) : null;

  // Spec 189 FR 24 (artboard "Web · +pontos ao marcar"): the goal line with its small bar, or the reached state, and the
  // requests to answer; each opens Points.
  const points = hasPoints ? (
    <View style={groupLabels ? styles.group : styles.lines}>
      {section.points.goals.map((goal) =>
        goal.reached ? (
          <Touchable
            accessibilityLabel={goal.reachedLabel}
            accessibilityRole="link"
            key={goal.familyId}
            onPress={() => props.onPoints(goal.familyId)}
            style={styles.pointsReached}
            testID={homeTestIds.routinesPointsGoal}
          >
            <Text.Caption size={13} value={goal.reachedLabel} weight="800" />
            <Badge label={goal.total} tone="income" />
          </Touchable>
        ) : (
          <Touchable
            accessibilityLabel={goal.label}
            accessibilityRole="link"
            key={goal.familyId}
            onPress={() => props.onPoints(goal.familyId)}
            style={styles.pointsGoal}
            testID={homeTestIds.routinesPointsGoal}
          >
            <Text.Caption size={13} value={goal.label} weight="800" />
            <ProgressBar
              accessibilityLabel={goal.label}
              progress={goal.ratio}
              thin
              tone="warning"
            />
          </Touchable>
        ),
      )}
      {section.points.requests ? (
        <TintLink
          chevron
          compact={phone}
          label={section.points.requests}
          onPress={() => props.onPoints()}
          testID={homeTestIds.routinesPointsRequests}
          tone="accent"
        />
      ) : null}
    </View>
  ) : null;

  return (
    <>
      {week}
      {needs}
      {points}
    </>
  );
}

export default RoutineHomeLines;
