import { useEffect, useRef, useState } from "react";
import { View } from "react-native";

import {
  AvatarStack,
  Badge,
  Card,
  Highlight,
  Icon,
  IconButton,
  IconTile,
  MaintenanceBadge,
  RoomBadge,
  RoundCheck,
  Text,
} from "@components";
import { useTranslation } from "@presentation/i18n";
import ExpensePlanChip from "@screens/Routine/components/ExpensePlanChip";
import OccurrenceCommentBadge from "@screens/Routine/components/OccurrenceCommentBadge";
import OccurrenceMenu from "@screens/Routine/components/OccurrenceMenu";
import PointsChip from "@screens/Routine/components/PointsChip";
import StockLines from "@screens/Routine/components/StockLines";
import { OccurrenceUI } from "@screens/Routine/models/OccurrenceUIModel";
import routineTestIds from "@screens/Routine/testIds";

import HabitProgressRow from "../HabitProgressRow";
import useStyles from "./styles";

export interface OccurrenceRowProps {
  // Phone layout: no routine tile (the artboard keeps the row to the circle, text, avatars and menu).
  compact: boolean;
  // Spec 185 FR 5 (artboard "Web · Hoje por cômodo"): a plain line inside a room card: no card, no routine tile, no room badge,
  // the circle 28 and the name 14/800 with the 12/700 meta.
  grouped?: boolean;
  // Spec 180 FR 19: the row of the task a reminder opened: tinted for 2 seconds and scrolled into view.
  highlighted?: boolean;
  meId: string;
  model: OccurrenceUI;
  onCancelRequest: (model: OccurrenceUI) => void;
  onChange: (model: OccurrenceUI) => void;
  onCheck: (model: OccurrenceUI) => void;
  // Spec 190 FR 16: opens the conversation of the occurrence (the badge and the "Comments" menu item).
  onComments?: (model: OccurrenceUI) => void;
  // Spec 191 FR 7, 16: the habit row of a task with a goal: "+step", "Undo the last entry", "Other value" (the entries sheet).
  onGoalAdd?: (model: OccurrenceUI) => void;
  onGoalOther?: (model: OccurrenceUI) => void;
  onGoalUndo?: (model: OccurrenceUI) => void;
  onMarkBy: (model: OccurrenceUI) => void;
  onMarkNote?: (model: OccurrenceUI) => void;
  onOpenTask: (model: OccurrenceUI) => void;
  onPass: (model: OccurrenceUI) => void;
  // Reports the y of the row inside the scrolling content once, when it is highlighted.
  onReveal?: (y: number) => void;
  onSkip: (model: OccurrenceUI) => void;
  onSwap: (model: OccurrenceUI) => void;
  onUndo: (model: OccurrenceUI) => void;
  onViewHistory: (model: OccurrenceUI) => void;
  today: string;
}

const ids = routineTestIds.today;
const NOTE_ICON = 16;
const GROUPED_CHECK = 28;
const GROUPED_NAME = 14;
const GROUPED_META = 12;
// Spec 175 FR 18: "Your turn" is the accent, someone else's turn is quiet, "In place of" is the done tint.
const TURN_TONES = {
  former: "neutral",
  inPlaceOf: "income",
  mine: "accent",
  other: "neutral",
} as const;

// Spec 174 FR 27: the circle (one tap done, a tap on a marked circle undoes), the routine tile, the name, the meta
// line, the badges (overdue is a word, never only a color), the assignees and the overflow menu.
function OccurrenceRow(props: OccurrenceRowProps) {
  const { model } = props;
  const { styles, theme } = useStyles();
  const { t } = useTranslation();
  const [menuOpen, setMenuOpen] = useState(false);
  const rowRef = useRef<View>(null);

  useEffect(() => {
    if (!props.highlighted || !props.onReveal) {
      return;
    }

    // The screen opens at the top, so the window y of the row is its y in the scrolling content.
    rowRef.current?.measureInWindow((_x, y) => props.onReveal?.(y));
  }, [props.highlighted]);

  // Spec 177: the phone row badge is the compact one (11/800, radius 9) and the owner avatar is 24 instead of 26.
  const sizeOf = props.compact ? "compact" : "default";
  const grouped = props.grouped === true;
  const checkState = {
    DONE: "done",
    // Spec 179: a missed row reads as the grey circle next to its "Missed" tag.
    MISSED: "skipped",
    OVERDUE: "overdue",
    PENDING: "pending",
    SKIPPED: "skipped",
  } as const;

  const badgeList = (
    <View style={styles.meta}>
      {model.badges.map((badge) => (
        <Badge
          key={badge.key}
          label={badge.label}
          size={sizeOf}
          tone={badge.tone}
          variant="soft"
        />
      ))}
      {model.swap ? (
        <Badge
          label={model.swap.label}
          size={sizeOf}
          testID={
            model.swap.kind === "swapped" || model.swap.kind === "changed"
              ? ids.rowBadge(model.taskId, model.dueDate)
              : ids.rowRequest(model.taskId, model.dueDate)
          }
          tone={model.swap.tone}
          variant="soft"
        />
      ) : null}
      {model.turn ? (
        <Badge
          label={model.turn.label}
          size={sizeOf}
          testID={ids.turn(model.taskId, model.dueDate)}
          tone={TURN_TONES[model.turn.badge]}
          variant="soft"
        />
      ) : null}
      {model.readOnly ? (
        <Badge
          label={t("routines.today.readOnly")}
          size={sizeOf}
          testID={ids.readOnly}
          tone="neutral"
        />
      ) : null}
      {model.room && !grouped ? (
        <RoomBadge
          color={model.room.dot}
          label={model.room.name}
          size={props.compact ? "tagCompact" : "tag"}
          testID={routineTestIds.taskRow.room(model.taskId)}
        />
      ) : null}
      {model.maintenance ? (
        <MaintenanceBadge
          label={t("routines.today.maintenanceBadge")}
          size={props.compact ? "compact" : "default"}
        />
      ) : null}
      <PointsChip
        compact={props.compact}
        done={model.occurrence.mark?.status === "DONE"}
        points={model.occurrence.points}
        testID={ids.rowPoints(model.taskId, model.dueDate)}
      />
      {model.note ? (
        <View
          accessibilityLabel={t("routines.today.noteIcon")}
          nativeID={ids.rowNote(model.taskId, model.dueDate)}
          testID={ids.rowNote(model.taskId, model.dueDate)}
        >
          <Icon
            color={theme.colors.textSecondary}
            name="note-text-outline"
            size={NOTE_ICON}
          />
        </View>
      ) : null}
    </View>
  );

  // Spec 191 FR 16: a task with a goal draws the habit row (ring, progress, bar and buttons) in place of the circle and the name.
  const habit =
    model.goal && props.onGoalAdd && props.onGoalOther && props.onGoalUndo ? (
      <HabitProgressRow
        compact={props.compact}
        model={model}
        onAdd={props.onGoalAdd}
        onOther={props.onGoalOther}
        onUndo={props.onGoalUndo}
      />
    ) : null;
  const main = habit ?? (
    <>
      <RoundCheck
        accessibilityLabel={model.checkLabel}
        diameter={grouped ? GROUPED_CHECK : undefined}
        disabled={model.readOnly}
        onPress={() => props.onCheck(model)}
        state={checkState[model.state]}
        testID={ids.check(model.taskId, model.dueDate)}
      />
      {props.compact || grouped ? null : (
        <IconTile
          color={model.routineColor}
          name={model.routineIcon}
          size="md"
        />
      )}
      <View style={styles.body}>
        <Text.BodyStrong
          numberOfLines={2}
          size={grouped ? GROUPED_NAME : undefined}
          tone={model.marked ? "secondary" : undefined}
          value={model.name}
          weight={grouped ? "800" : undefined}
        />
        <Text.Caption
          numberOfLines={2}
          size={grouped ? GROUPED_META : undefined}
          tone="secondary"
          value={model.meta}
          weight={grouped ? "700" : undefined}
        />
        {props.compact ? badgeList : null}
        <StockLines
          compact={props.compact}
          items={model.occurrence.stockItems}
          left={!props.compact}
          mode={props.compact ? undefined : model.occurrence.stockMode}
          taskId={model.taskId}
          testIDs={ids}
        />
        <ExpensePlanChip
          compact={props.compact}
          plan={model.occurrence.expensePlan}
          testID={ids.expensePlanChip(model.taskId, model.dueDate)}
        />
      </View>
      {props.compact ? null : badgeList}
    </>
  );
  const content = (
    <View style={styles.root}>
      {main}
      <OccurrenceCommentBadge
        comments={model.occurrence.comments}
        onPress={() => props.onComments?.(model)}
        testID={ids.rowComments(model.taskId, model.dueDate)}
      />
      {model.assignees.length > 0 ? (
        <AvatarStack
          accessibilityLabel={model.assignees
            .map((person) => person.name)
            .join(", ")}
          diameter={props.compact ? 24 : 26}
          max={3}
          people={model.assignees}
        />
      ) : null}
      <OccurrenceMenu
        anchor={
          <IconButton
            accessibilityLabel={model.menuLabel}
            name="dots-horizontal"
            onPress={() => setMenuOpen(true)}
            testID={ids.overflow(model.taskId, model.dueDate)}
          />
        }
        meId={props.meId}
        model={model}
        onCancelRequest={() => props.onCancelRequest(model)}
        onChange={() => props.onChange(model)}
        onClose={() => setMenuOpen(false)}
        onComments={
          props.onComments ? () => props.onComments?.(model) : undefined
        }
        onGoalEntries={
          props.onGoalOther ? () => props.onGoalOther?.(model) : undefined
        }
        onMarkBy={() => props.onMarkBy(model)}
        onMarkDoneWithNote={
          props.onMarkNote ? () => props.onMarkNote?.(model) : undefined
        }
        onOpenTask={() => props.onOpenTask(model)}
        onPass={() => props.onPass(model)}
        onSkip={() => props.onSkip(model)}
        onSwap={() => props.onSwap(model)}
        onUndo={() => props.onUndo(model)}
        onViewHistory={() => props.onViewHistory(model)}
        today={props.today}
        visible={menuOpen}
      />
    </View>
  );

  return (
    <View ref={rowRef}>
      <Highlight active={props.highlighted} outlined tone="income">
        {grouped ? (
          <View testID={ids.row(model.taskId, model.dueDate)}>{content}</View>
        ) : (
          <Card padding="sm" testID={ids.row(model.taskId, model.dueDate)}>
            {content}
          </Card>
        )}
      </Highlight>
    </View>
  );
}

export default OccurrenceRow;
