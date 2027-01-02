import { Fragment } from "react";
import { View } from "react-native";

import {
  Avatar,
  Badge,
  Card,
  ColorDot,
  Divider,
  RoundCheck,
  Text,
  Touchable,
} from "@components";
import ExpensePlanChip from "@screens/Routine/components/ExpensePlanChip";
import OccurrenceCommentBadge from "@screens/Routine/components/OccurrenceCommentBadge";
import StockLines from "@screens/Routine/components/StockLines";
import routineTestIds from "@screens/Routine/testIds";
import {
  WeekChipUI,
  WeekDaySectionUI,
} from "@screens/Routine/Week/models/RoutineWeekUIModel";
import useStyles from "@screens/Routine/Week/styles";

export interface WeekDaySectionProps {
  day: WeekDaySectionUI;
  onComments?: (chip: WeekChipUI) => void;
  onLayout: (date: string, y: number) => void;
  onSelect: (chip: WeekChipUI) => void;
  selectedKey?: string;
}

const AVATAR = 24;
const CARD_RADIUS = 16;
const CIRCLE = 24;
const ROOM_DOT = 6;
const TODAY_BORDER = 2;
// "Missed" has no circle of its own: it reads as the grey skipped one, next to its tag.
const CIRCLE_STATE = {
  done: "done",
  missed: "skipped",
  overdue: "overdue",
  pending: "pending",
  skipped: "skipped",
} as const;

// Spec 178 FR 19: one day of the phone list: the title and `done/total`, then the people of that day with every item (a
// state circle, the name, the meta line and a tag, centered on the row).
function WeekDaySection(props: WeekDaySectionProps) {
  const { styles } = useStyles();
  const { day } = props;

  return (
    <View
      onLayout={(event) => props.onLayout(day.date, event.nativeEvent.layout.y)}
      style={styles.day}
      testID={routineTestIds.week.daySection(day.date)}
    >
      <View style={styles.dayHead}>
        <View style={styles.fill}>
          <Text.Heading
            size={16}
            tone={day.isToday ? "accent" : "primary"}
            value={day.title}
            weight="800"
          />
        </View>
        <Text.BodyStrong
          size={13}
          tone="secondary"
          value={day.total}
          weight="800"
        />
      </View>
      <Card
        borderWidth={day.isToday ? TODAY_BORDER : undefined}
        cornerRadius={CARD_RADIUS}
        padding="none"
        softAccent={day.isToday}
      >
        <View style={styles.dayBody}>
          {day.groups.map((group, index) => (
            <Fragment key={group.id}>
              {index > 0 ? <Divider /> : null}
              <View
                style={styles.group}
                testID={routineTestIds.week.row(group.id)}
              >
                <View style={styles.groupHead}>
                  <Avatar
                    diameter={AVATAR}
                    name={group.kind === "UNASSIGNED" ? "·" : group.name}
                    neutral={group.kind === "UNASSIGNED"}
                  />
                  <View style={styles.fill}>
                    <Text.BodyStrong
                      numberOfLines={1}
                      size={13}
                      tone="secondary"
                      value={group.name}
                      weight="800"
                    />
                  </View>
                  <Text.Caption
                    size={12}
                    tone="secondary"
                    value={group.count}
                    weight="700"
                  />
                </View>
                {group.items.map((item) => (
                  <Touchable
                    accessibilityLabel={item.accessibilityLabel}
                    accessibilityRole="button"
                    key={item.key}
                    minTouchTarget={false}
                    onPress={() => props.onSelect(item)}
                    selected={props.selectedKey === item.key}
                    style={styles.itemRow}
                    testID={routineTestIds.week.item(
                      item.item.taskId,
                      item.item.dueDate,
                    )}
                  >
                    <RoundCheck
                      accessibilityLabel={item.label}
                      decorative
                      diameter={CIRCLE}
                      state={CIRCLE_STATE[item.state]}
                    />
                    <View style={styles.itemMeta}>
                      <View style={styles.itemTitle}>
                        {item.dotColor ? (
                          <ColorDot
                            color={item.dotColor}
                            shape="circle"
                            size={ROOM_DOT}
                          />
                        ) : null}
                        <View style={styles.itemTitleText}>
                          <Text.BodyStrong
                            numberOfLines={2}
                            size={14}
                            value={item.label}
                            weight="800"
                          />
                        </View>
                      </View>
                      <Text.Caption
                        numberOfLines={2}
                        size={12}
                        tone="secondary"
                        value={item.meta}
                        weight="700"
                      />
                      <StockLines
                        compact
                        items={item.item.stockItems}
                        taskId={item.item.taskId}
                        testIDs={routineTestIds.week}
                      />
                      <ExpensePlanChip
                        compact
                        plan={item.item.expensePlan}
                        testID={routineTestIds.week.expensePlanChip(
                          item.item.taskId,
                          item.item.dueDate,
                        )}
                      />
                    </View>
                    <OccurrenceCommentBadge
                      comments={item.item.comments}
                      onPress={() => props.onComments?.(item)}
                      testID={routineTestIds.week.chipComments(
                        item.item.taskId,
                        item.item.dueDate,
                      )}
                    />
                    <Badge
                      label={item.tag.label}
                      size="compact"
                      tone={item.tag.tone}
                    />
                  </Touchable>
                ))}
              </View>
            </Fragment>
          ))}
        </View>
      </Card>
    </View>
  );
}

export default WeekDaySection;
