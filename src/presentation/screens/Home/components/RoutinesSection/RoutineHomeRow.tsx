import { View } from "react-native";

import {
  Badge,
  Button,
  Divider,
  ProgressBar,
  RoundCheck,
  StockStateBadge,
  Text,
  Touchable,
} from "@components";
import ColorDot from "@components/ColorDot";
import { RoutineHomeRowUIModel } from "@screens/Home/models/RoutineHomeRowUIModel";
import homeTestIds from "@screens/Home/testIds";

import useStyles from "./styles";

interface Props {
  isSplitLayout: boolean;
  onGoalAdd: (taskId: string, dueDate: string) => void;
  onGoalUndo: (taskId: string, dueDate: string) => void;
  onOpen: (taskId: string) => void;
  onToggle: (taskId: string, dueDate: string) => void;
  row: RoutineHomeRowUIModel;
}

// Spec 189 FR 24: "N pts" on a pending row, the green "+N" chip on the ticked one.
function PointsTag(props: {
  points: NonNullable<RoutineHomeRowUIModel["points"]>;
  taskId: string;
}) {
  return props.points.done ? (
    <Badge
      label={props.points.label}
      testID={homeTestIds.routinesPointsChip(props.taskId)}
      tone="income"
      variant="soft"
    />
  ) : (
    <Text.Caption
      size={12}
      testID={homeTestIds.routinesPointsChip(props.taskId)}
      tone="secondary"
      value={props.points.label}
      weight="800"
    />
  );
}

const DOT_WEB = 10;
const DOT_PHONE = 8;
const CHECK = 44;
const GLYPH = 18;

// Spec 181 FR 7: circle (44 px), routine dot, name, routine line, "Any member" badge and the time on the right.
// On the phone the dot and the badge sit inside the second line.
function RoutineHomeRow({
  isSplitLayout,
  onGoalAdd,
  onGoalUndo,
  onOpen,
  onToggle,
  row,
}: Props) {
  const { styles } = useStyles();
  const dot = row.dotTint ? (
    <ColorDot
      color={row.dotTint}
      shape="circle"
      size={isSplitLayout ? DOT_WEB : DOT_PHONE}
    />
  ) : null;
  const badge = row.anyMember ? (
    <Badge
      label={row.anyMemberLabel}
      size={isSplitLayout ? "home" : "tagCompact"}
    />
  ) : null;

  const stock = row.stock ? (
    <StockStateBadge
      label={row.stock.label}
      size="compact"
      state={row.stock.state}
      testID={homeTestIds.routinesStock(row.taskId)}
    />
  ) : null;

  const pointsChip = row.points ? (
    <PointsTag points={row.points} taskId={row.taskId} />
  ) : null;

  return (
    <View testID={homeTestIds.routinesRow(row.taskId)}>
      <Divider />
      <View style={[styles.row, isSplitLayout ? undefined : styles.rowPhone]}>
        {row.goal ? null : (
          <RoundCheck
            accessibilityLabel={row.checkLabel}
            diameter={CHECK}
            glyph={GLYPH}
            onPress={() => onToggle(row.taskId, row.dueDate)}
            state={row.struck ? "done" : "pending"}
            testID={homeTestIds.routinesCheck(row.taskId)}
          />
        )}
        {isSplitLayout ? dot : null}
        <Touchable
          accessibilityLabel={row.name}
          accessibilityRole="link"
          onPress={() => onOpen(row.taskId)}
          style={styles.nameTarget}
          testID={homeTestIds.routinesName(row.taskId)}
        >
          <View style={isSplitLayout ? styles.texts : styles.textsPhone}>
            <Text.Body
              numberOfLines={2}
              size={15}
              strikethrough={row.struck}
              tone={row.struck ? "secondary" : "primary"}
              value={row.name}
              weight="800"
            />
            {row.goal ? (
              <Text.Caption
                size={12}
                tone={row.goal.done ? "income" : "secondary"}
                value={row.goal.progress}
                weight="700"
              />
            ) : null}
            {row.goal ? (
              <ProgressBar
                accessibilityLabel={row.goal.progress}
                progress={row.goal.pct / 100}
                thin
                tone={row.goal.done ? "income" : "accent"}
              />
            ) : null}
            <View style={styles.line}>
              {isSplitLayout ? null : dot}
              <Text.Caption
                numberOfLines={1}
                size={12}
                value={row.routineLine}
                weight="600"
              />
              {isSplitLayout ? null : badge}
              {isSplitLayout ? null : stock}
            </View>
          </View>
        </Touchable>
        {isSplitLayout ? badge : null}
        {isSplitLayout ? stock : null}
        {pointsChip}
        {row.goal ? (
          <Button.Primary
            accessibilityLabel={
              row.goal.done ? row.goal.undoLabel : row.goal.addLabel
            }
            label={row.goal.done ? row.goal.undoLabel : row.goal.stepLabel}
            onPress={() =>
              row.goal?.done
                ? onGoalUndo(row.taskId, row.dueDate)
                : onGoalAdd(row.taskId, row.dueDate)
            }
            size="row"
            strong
            testID={
              row.goal.done
                ? homeTestIds.routinesCheck(row.taskId)
                : homeTestIds.routinesGoalAdd(row.taskId)
            }
          />
        ) : (
          <Text.Caption
            size={13}
            tone={row.overdue ? "warning" : "primary"}
            value={row.timeLabel}
            weight="800"
          />
        )}
      </View>
    </View>
  );
}

export default RoutineHomeRow;
