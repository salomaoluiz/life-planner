import { useState } from "react";
import { View } from "react-native";

import {
  AvatarStack,
  Badge,
  Card,
  IconButton,
  IconTile,
  RoundCheck,
  Text,
} from "@components";
import { useTranslation } from "@presentation/i18n";
import routineTestIds from "@screens/Routine/testIds";
import { OccurrenceUI } from "@screens/Routine/Today/models/OccurrenceUIModel";

import OccurrenceMenu from "../OccurrenceMenu";
import useStyles from "./styles";

export interface OccurrenceRowProps {
  // Phone layout: no routine tile (the artboard keeps the row to the circle, text, avatars and menu).
  compact: boolean;
  model: OccurrenceUI;
  onCheck: (model: OccurrenceUI) => void;
  onMarkBy: (model: OccurrenceUI) => void;
  onOpenTask: (model: OccurrenceUI) => void;
  onSkip: (model: OccurrenceUI) => void;
  onUndo: (model: OccurrenceUI) => void;
}

const ids = routineTestIds.today;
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
  const { styles } = useStyles();
  const { t } = useTranslation();
  const [menuOpen, setMenuOpen] = useState(false);
  const checkState = {
    DONE: "done",
    OVERDUE: "overdue",
    PENDING: "pending",
    SKIPPED: "skipped",
  } as const;

  return (
    <Card padding="sm" testID={ids.row(model.taskId, model.dueDate)}>
      <View style={styles.root}>
        <RoundCheck
          accessibilityLabel={model.checkLabel}
          disabled={model.readOnly}
          onPress={() => props.onCheck(model)}
          state={checkState[model.state]}
          testID={ids.check(model.taskId, model.dueDate)}
        />
        {props.compact ? null : (
          <IconTile
            color={model.routineColor}
            name={model.routineIcon}
            size="md"
          />
        )}
        <View style={styles.body}>
          <Text.BodyStrong
            numberOfLines={2}
            tone={model.marked ? "secondary" : undefined}
            value={model.name}
          />
          <View style={styles.meta}>
            <Text.Caption
              numberOfLines={2}
              tone="secondary"
              value={model.meta}
            />
            {model.badges.map((badge) => (
              <Badge key={badge.key} label={badge.label} tone={badge.tone} />
            ))}
            {model.turn ? (
              <Badge
                label={model.turn.label}
                testID={ids.turn(model.taskId, model.dueDate)}
                tone={TURN_TONES[model.turn.badge]}
              />
            ) : null}
            {model.readOnly ? (
              <Badge
                label={t("routines.today.readOnly")}
                testID={ids.readOnly}
                tone="neutral"
              />
            ) : null}
          </View>
        </View>
        {model.assignees.length > 0 ? (
          <AvatarStack
            accessibilityLabel={model.assignees
              .map((person) => person.name)
              .join(", ")}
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
          model={model}
          onClose={() => setMenuOpen(false)}
          onMarkBy={() => props.onMarkBy(model)}
          onOpenTask={() => props.onOpenTask(model)}
          onSkip={() => props.onSkip(model)}
          onUndo={() => props.onUndo(model)}
          visible={menuOpen}
        />
      </View>
    </Card>
  );
}

export default OccurrenceRow;
