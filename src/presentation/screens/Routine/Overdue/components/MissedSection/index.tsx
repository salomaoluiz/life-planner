import { useState } from "react";
import { View } from "react-native";

import {
  Badge,
  Button,
  Card,
  Divider,
  Icon,
  IconButton,
  IconTile,
  Text,
  Touchable,
} from "@components";
import { useTranslation } from "@presentation/i18n";
import OccurrenceCommentBadge from "@screens/Routine/components/OccurrenceCommentBadge";
import OccurrenceMenu from "@screens/Routine/components/OccurrenceMenu";
import { RoutineOverdueVM } from "@screens/Routine/Overdue/hooks";
import { OverdueMissedUI } from "@screens/Routine/Overdue/models/RoutineOverdueUIModel";
import useStyles from "@screens/Routine/Overdue/styles";
import routineTestIds from "@screens/Routine/testIds";

export interface MissedSectionProps {
  compact: boolean;
  vm: RoutineOverdueVM;
}

const ids = routineTestIds.overdue;
const RADIUS = 18;
const CHEVRON = 18;

function MissedRow(props: {
  compact: boolean;
  group: OverdueMissedUI;
  vm: RoutineOverdueVM;
}) {
  const { compact, group, vm } = props;
  const { styles } = useStyles();
  const { t } = useTranslation();
  const [menuOpen, setMenuOpen] = useState(false);
  const first = group.items[0];
  const readOnly = first.readOnly;
  const skipAll = (
    <Button.Outline
      label={t("routines.overdue.skipAll")}
      onPress={() => vm.onSkipAll(group)}
      size={compact ? "slimCompact" : "row"}
      strong
      testID={ids.missedSkipAll(group.taskId)}
    />
  );

  function actions() {
    if (readOnly) {
      return null;
    }

    if (group.many) {
      return skipAll;
    }

    if (compact) {
      return (
        <OccurrenceMenu
          anchor={
            <IconButton
              accessibilityLabel={first.ui.menuLabel}
              cornerRadius={12}
              diameter={40}
              name="dots-horizontal"
              onPress={() => setMenuOpen(true)}
              size={16}
              testID={ids.itemMenu(first.taskId, first.dueDate)}
              variant="outlined"
            />
          }
          meId={vm.meId}
          model={first.ui}
          onCancelRequest={noop}
          onChange={noop}
          onClose={() => setMenuOpen(false)}
          onComments={() => vm.onComments(first.ui)}
          onMarkBy={() => vm.onMarkBy(first.ui)}
          onMarkDone={{
            label: t("routines.overdue.markDone"),
            onPress: () => vm.onMarkDoneMissed(first),
            testID: ids.missedMarkDone(first.taskId, first.dueDate),
          }}
          onMarkDoneWithNote={() => vm.onMarkNote(first.ui)}
          onOpenTask={() => vm.onOpenTask(first.ui)}
          onPass={noop}
          onSkip={() => vm.onSkip(first.ui)}
          onSwap={noop}
          onUndo={noop}
          onViewHistory={() => vm.onViewHistory(first.ui)}
          today={vm.today}
          visible={menuOpen}
        />
      );
    }

    return (
      <View style={styles.actions}>
        <Button.Outline
          label={t("routines.menu.skip")}
          onPress={() => vm.onSkip(first.ui)}
          size="row"
          strong
          testID={ids.missedSkip(first.taskId, first.dueDate)}
        />
        <Button.Outline
          label={t("routines.overdue.markDone")}
          onPress={() => vm.onMarkDoneMissed(first)}
          size="row"
          strong
          testID={ids.missedMarkDone(first.taskId, first.dueDate)}
        />
      </View>
    );
  }

  return (
    <>
      <Divider />
      <View
        style={compact ? styles.missedRowCompact : styles.missedRow}
        testID={ids.missedItem(first.taskId, first.dueDate)}
      >
        <IconTile
          cornerRadius={compact ? 10 : 12}
          diameter={compact ? 36 : 40}
          glyphSize={compact ? 16 : 18}
          missed
        />
        <View style={compact ? styles.column : styles.rowText}>
          <View style={styles.tags}>
            <Text.BodyStrong
              size={compact ? 14 : 15}
              value={group.name}
              weight="800"
            />
            {compact ? null : (
              <Badge label={group.tag} size="tag" tone="neutral" />
            )}
          </View>
          <Text.Caption
            size={compact ? 12 : 13}
            tone="secondary"
            value={group.meta}
            weight="600"
          />
        </View>
        {group.many ? null : (
          <OccurrenceCommentBadge
            comments={first.ui.occurrence.comments}
            onPress={() => vm.onComments(first.ui)}
            testID={ids.missedComments(first.taskId, first.dueDate)}
          />
        )}
        {actions()}
      </View>
    </>
  );
}

// Spec 179 FR 11: "Missed in the last 7 days": open on the web, folded on the phone until the toggle. A task with more
// than one missed date is one row with "Skip all".
function MissedSection({ compact, vm }: MissedSectionProps) {
  const { styles, theme } = useStyles();
  const { t } = useTranslation();

  if (vm.missedCount === 0) {
    return null;
  }

  const open = vm.missedOpen ?? !compact;

  return (
    <Card cornerRadius={RADIUS} padding="none">
      <View style={compact ? styles.missedBodyCompact : styles.missedBody}>
        <Touchable
          accessibilityRole="button"
          expanded={open}
          minTouchTarget={false}
          onPress={() => vm.onToggleMissed(open)}
          style={styles.missedToggle}
          testID={ids.missedToggle}
        >
          <View style={styles.column}>
            <Text.Heading
              size={compact ? 15 : 16}
              value={t("routines.overdue.missed.title", {
                count: vm.missedCount,
              })}
              weight="800"
            />
          </View>
          {compact ? null : (
            <Text.Caption
              size={13}
              tone="secondary"
              value={t("routines.overdue.missed.hint")}
              weight="700"
            />
          )}
          <Icon
            color={theme.colors.textPrimary}
            name={open ? "chevron-up" : "chevron-down"}
            size={CHEVRON}
          />
        </Touchable>
        {open
          ? vm.missed.map((group) => (
              <MissedRow
                compact={compact}
                group={group}
                key={group.key}
                vm={vm}
              />
            ))
          : null}
      </View>
    </Card>
  );
}

function noop() {
  // Overdue items are never requestable, so these menu entries never show.
}

export default MissedSection;
