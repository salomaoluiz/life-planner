import { useState } from "react";
import { View } from "react-native";

import {
  Badge,
  Button,
  Divider,
  IconButton,
  IconTile,
  Text,
} from "@components";
import { useTranslation } from "@presentation/i18n";
import ExpensePlanChip from "@screens/Routine/components/ExpensePlanChip";
import OccurrenceCommentBadge from "@screens/Routine/components/OccurrenceCommentBadge";
import OccurrenceMenu from "@screens/Routine/components/OccurrenceMenu";
import PointsChip from "@screens/Routine/components/PointsChip";
import StockLines from "@screens/Routine/components/StockLines";
import { RoutineOverdueVM } from "@screens/Routine/Overdue/hooks";
import { OverdueRowUI } from "@screens/Routine/Overdue/models/RoutineOverdueUIModel";
import useStyles from "@screens/Routine/Overdue/styles";
import routineTestIds from "@screens/Routine/testIds";

export interface OverdueRowProps {
  compact: boolean;
  row: OverdueRowUI;
  vm: RoutineOverdueVM;
}

const ids = routineTestIds.overdue;
const TILE_RADIUS = 12;
const DOTS = 18;

function noop() {
  // Overdue items are never requestable, so these menu entries never show.
}

// Spec 179 FR 9-10: one overdue item: the tag with its age, the meta line, when it becomes missed and the actions (Skip,
// Do it now, the menu). The phone stacks the buttons under the text.
function OverdueRow({ compact, row, vm }: OverdueRowProps) {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const [menuOpen, setMenuOpen] = useState(false);
  const model = row.ui;

  const menu = (
    <OccurrenceMenu
      anchor={
        <IconButton
          accessibilityLabel={model.menuLabel}
          cornerRadius={TILE_RADIUS}
          name="dots-horizontal"
          onPress={() => setMenuOpen(true)}
          size={DOTS}
          testID={ids.itemMenu(row.taskId, row.dueDate)}
          variant="outlined"
        />
      }
      hideSkip
      meId={vm.meId}
      model={model}
      onCancelRequest={noop}
      onChange={() => vm.onChangeOwner(model)}
      onClose={() => setMenuOpen(false)}
      onComments={() => vm.onComments(model)}
      onMarkBy={() => vm.onMarkBy(model)}
      onMarkDoneWithNote={() => vm.onMarkNote(model)}
      onOpenTask={() => vm.onOpenTask(model)}
      onPass={noop}
      onSkip={noop}
      onSwap={noop}
      onUndo={noop}
      onViewHistory={() => vm.onViewHistory(model)}
      today={vm.today}
      visible={menuOpen}
    />
  );
  const comments = (
    <OccurrenceCommentBadge
      comments={model.occurrence.comments}
      onPress={() => vm.onComments(model)}
      testID={ids.itemComments(row.taskId, row.dueDate)}
    />
  );
  const skip = (
    <Button.Outline
      label={t("routines.menu.skip")}
      onPress={() => vm.onSkip(model)}
      size="row"
      strong
      style={compact ? styles.growButton : undefined}
      testID={ids.itemSkip(row.taskId, row.dueDate)}
    />
  );
  const doNow = (
    <Button.Primary
      label={t("routines.overdue.doNow")}
      onPress={() => vm.onDoNow(row)}
      size="row"
      strong
      style={compact ? styles.growButton : undefined}
      testID={ids.itemDoNow(row.taskId, row.dueDate)}
    />
  );

  if (compact) {
    return (
      <>
        <Divider />
        <View
          style={styles.rowCompact}
          testID={ids.item(row.taskId, row.dueDate)}
        >
          <View style={styles.column}>
            <View style={styles.tagsCompact}>
              <Text.BodyStrong size={14} value={row.name} weight="800" />
              <Badge label={row.tagShort} size="tagCompact" tone="expense" />
              {row.alertLabel ? (
                <Badge
                  icon="exclamation-thick"
                  label={row.alertLabel}
                  size="tagCompact"
                  tone="warning"
                />
              ) : null}
            </View>
            <Text.Caption
              size={12}
              tone="secondary"
              value={row.meta}
              weight="600"
            />
            <Text.Caption
              size={12}
              tone="warning"
              value={row.deadlineShort}
              weight="700"
            />
            <StockLines
              compact
              items={model.occurrence.stockItems}
              taskId={row.taskId}
              testIDs={ids}
            />
            <ExpensePlanChip
              compact
              plan={model.occurrence.expensePlan}
              testID={ids.expensePlanChip(row.taskId, row.dueDate)}
            />
            <PointsChip
              compact
              done={false}
              points={model.occurrence.points}
              testID={ids.rowPoints(row.taskId, row.dueDate)}
            />
          </View>
          {comments}
          {row.readOnly ? null : (
            <View style={styles.actionsCompact}>
              {doNow}
              {skip}
              {menu}
            </View>
          )}
        </View>
      </>
    );
  }

  return (
    <>
      <Divider />
      <View style={styles.rowWide} testID={ids.item(row.taskId, row.dueDate)}>
        <IconTile
          color={row.routineColor}
          cornerRadius={TILE_RADIUS}
          glyphSize={20}
          name={row.routineIcon}
          size="md"
        />
        <View style={styles.rowText}>
          <View style={styles.tags}>
            <Text.BodyStrong size={15} value={row.name} weight="800" />
            <Badge label={row.tag} size="tag" tone="expense" />
            {row.alertLabel ? (
              <Badge
                icon="exclamation-thick"
                label={row.alertLabel}
                size="tag"
                tone="warning"
              />
            ) : null}
          </View>
          <Text.Caption
            size={13}
            tone="secondary"
            value={row.meta}
            weight="600"
          />
          <Text.Caption
            size={12}
            tone="warning"
            value={row.deadline}
            weight="700"
          />
          <StockLines
            items={model.occurrence.stockItems}
            left
            mode={model.occurrence.stockMode}
            taskId={row.taskId}
            testIDs={ids}
          />
          <ExpensePlanChip
            plan={model.occurrence.expensePlan}
            testID={ids.expensePlanChip(row.taskId, row.dueDate)}
          />
          <PointsChip
            done={false}
            points={model.occurrence.points}
            testID={ids.rowPoints(row.taskId, row.dueDate)}
          />
        </View>
        {comments}
        {row.readOnly ? null : (
          <View style={styles.actions}>
            {skip}
            {doNow}
            {menu}
          </View>
        )}
      </View>
    </>
  );
}

export default OverdueRow;
