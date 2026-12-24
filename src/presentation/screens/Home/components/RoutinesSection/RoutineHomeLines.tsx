import { View } from "react-native";

import { Text, TintLink } from "@components";
import { RoutinesHomeSectionUIModel } from "@screens/Home/models/RoutinesHomeSectionUIModel";
import homeTestIds from "@screens/Home/testIds";

import useStyles from "./styles";

export interface RoutineHomeLinesProps {
  // The group labels ("Week", "Needs you") exist only on the two-column web card.
  groupLabels?: { needsYou: string; week: string };
  onOverdue: () => void;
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
  const hasNeeds = !!section.needsYou.overdue || !!section.needsYou.requests;

  if (!hasWeek && !hasNeeds) {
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

  return (
    <>
      {week}
      {needs}
    </>
  );
}

export default RoutineHomeLines;
