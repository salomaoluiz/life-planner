import { View } from "react-native";

import { OccurrenceChip, Text, Touchable } from "@components";
import {
  CELL_LIMIT,
  cellVisible,
} from "@domain/services/routine/groupRoutineWeek";
import { useTranslation } from "@presentation/i18n";
import OccurrenceCommentBadge from "@screens/Routine/components/OccurrenceCommentBadge";
import routineTestIds from "@screens/Routine/testIds";
import { WeekChipUI } from "@screens/Routine/Week/models/RoutineWeekUIModel";
import useStyles from "@screens/Routine/Week/styles";

export interface WeekCellProps {
  chips: WeekChipUI[];
  date: string;
  expanded: boolean;
  // Spec 190 FR 13: the counter in the chip corner opens the conversation.
  onComments?: (chip: WeekChipUI) => void;
  onSelect: (chip: WeekChipUI) => void;
  onToggle: (key: string) => void;
  rowId: string;
  selectedKey?: string;
}

const ids = routineTestIds.week;

// Spec 178 FR 7: the items of a person and a date (4 and "+N", opened in place; "Show less" closes it).
function WeekCell(props: WeekCellProps) {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const cellKey = `${props.rowId}|${props.date}`;
  const { moreCount, shown } = cellVisible(
    props.chips.map((chip) => chip.item),
    props.expanded,
  );
  const shownKeys = new Set(
    shown.map((item) => `${item.taskId}|${item.dueDate}`),
  );
  const visible = props.chips.filter((chip) => shownKeys.has(chip.key));
  const canCollapse = props.expanded && props.chips.length > CELL_LIMIT;

  return (
    <View style={styles.cell}>
      {visible.map((chip) => (
        <OccurrenceChip
          accessibilityLabel={chip.accessibilityLabel}
          badge={
            chip.item.comments ? (
              <OccurrenceCommentBadge
                comments={chip.item.comments}
                onPress={() => props.onComments?.(chip)}
                size="chip"
                testID={ids.chipComments(chip.item.taskId, chip.item.dueDate)}
              />
            ) : undefined
          }
          dotColor={chip.dotColor}
          key={chip.key}
          label={chip.label}
          onPress={() => props.onSelect(chip)}
          partial={chip.partial}
          selected={props.selectedKey === chip.key}
          state={chip.state}
          subLabel={chip.subLabel}
          testID={ids.item(chip.item.taskId, chip.item.dueDate)}
        />
      ))}
      {moreCount > 0 || canCollapse ? (
        <Touchable
          accessibilityLabel={
            moreCount > 0
              ? t("routines.week.more", { count: moreCount })
              : t("routines.week.showLess")
          }
          accessibilityRole="button"
          minTouchTarget={false}
          onPress={() => props.onToggle(cellKey)}
          style={styles.moreButton}
          testID={ids.cellMore(props.rowId, props.date)}
        >
          <Text.Caption
            size={12}
            tone="accent"
            value={
              moreCount > 0
                ? t("routines.week.more", { count: moreCount })
                : t("routines.week.showLess")
            }
            weight="800"
          />
        </Touchable>
      ) : null}
    </View>
  );
}

export default WeekCell;
