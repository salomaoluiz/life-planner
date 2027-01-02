import { View } from "react-native";

import {
  EmptyState,
  ErrorState,
  RoomGroupCard,
  RoomTile,
  Text,
} from "@components";
import Skeleton from "@components/Skeleton";
import { useTranslation } from "@presentation/i18n";
import { OccurrenceUI } from "@screens/Routine/models/OccurrenceUIModel";
import routineTestIds from "@screens/Routine/testIds";
import { TodayVM } from "@screens/Routine/Today/hooks";

import OccurrenceRow from "../OccurrenceRow";
import RequestsBlock from "../RequestsBlock";
import TodaySection from "../TodaySection";
import useStyles from "./styles";

export interface TodayBodyProps {
  compact: boolean;
  vm: TodayVM;
}

const ids = routineTestIds.today;

// Spec 174 FR 20, 31: the states of the day and its sections (previous days, the groups, done and skipped, the week
// goal), shared by the wide and the phone views.
function TodayBody({ compact, vm }: TodayBodyProps) {
  const { styles } = useStyles();
  const { t } = useTranslation();

  // "Done and skipped" is open on web and tablet, closed on the phone, until the user toggles it.
  const doneOpen = vm.doneOpen ?? !compact;

  function renderRow(model: OccurrenceUI, grouped = false) {
    return (
      <OccurrenceRow
        compact={compact}
        grouped={grouped}
        highlighted={
          vm.focus?.taskId === model.taskId &&
          vm.focus.dueDate === model.dueDate
        }
        key={model.key}
        meId={vm.meId}
        model={model}
        onCancelRequest={vm.onCancelRequest}
        onChange={vm.onChangeOwner}
        onCheck={vm.onCheck}
        onComments={vm.onComments}
        onGoalAdd={vm.onGoalAdd}
        onGoalOther={vm.onGoalOther}
        onGoalUndo={vm.onGoalUndo}
        onMarkBy={vm.onMarkBy}
        onMarkNote={vm.onMarkNote}
        onOpenTask={vm.onOpenTask}
        onPass={vm.onPass}
        onReveal={vm.onReveal}
        onSkip={vm.onSkip}
        onSwap={vm.onSwap}
        onUndo={vm.onUndo}
        onViewHistory={vm.onViewHistory}
        today={vm.today}
      />
    );
  }

  const requests = (
    <RequestsBlock
      busyId={vm.requestBusyId}
      compact={compact}
      items={vm.requestCards}
      onAccept={vm.onAcceptRequest}
      onBack={vm.onBackRequest}
      onRefuse={vm.onRefuseRequest}
      onUndo={vm.onUndoRequest}
      results={vm.requestResults}
    />
  );

  if (vm.isLoading) {
    return (
      <View style={styles.root} testID={ids.loading}>
        <Skeleton.Card />
        <Skeleton.Card />
      </View>
    );
  }

  if (vm.errorKey) {
    return (
      <ErrorState
        message={t(vm.errorKey)}
        onRetry={vm.onRetry}
        retryLabel={t("common.actions.tryAgain")}
        testID={ids.error}
      />
    );
  }

  if (vm.noRoutines) {
    return (
      <EmptyState
        actionLabel={t("routines.list.new")}
        icon="repeat"
        message={t("routines.list.emptyBody")}
        onAction={vm.onNewRoutine}
        testID={ids.noRoutines}
        title={t("routines.list.emptyTitle")}
      />
    );
  }

  if (vm.isEmpty) {
    return (
      <View style={styles.root}>
        {requests}
        <Text.Body
          testID={ids.empty}
          tone="secondary"
          value={t("routines.today.empty")}
        />
      </View>
    );
  }

  return (
    <View style={styles.root}>
      {requests}
      {vm.previous.length > 0 ? (
        <TodaySection
          badge={
            vm.previousBadge.count > 0
              ? { ...vm.previousBadge, testID: ids.previousBadge }
              : undefined
          }
          footerLink={
            vm.previousSeeAll
              ? {
                  label: vm.previousSeeAll,
                  onPress: vm.onSeeAllOverdue,
                  testID: ids.previousSeeAll,
                }
              : undefined
          }
          testID={ids.section("PREVIOUS")}
          title={vm.previousTitle}
          tone="expense"
        >
          {vm.previous.map((row) => renderRow(row))}
        </TodaySection>
      ) : null}
      {vm.roomGroups.length > 0 ? (
        <View style={styles.groups}>
          {vm.roomGroups.map((group) => (
            <View
              key={group.key}
              style={compact ? styles.groupCompact : styles.group}
            >
              <RoomGroupCard
                count={group.count}
                countTestID={ids.groupCount(group.key)}
                testID={ids.group(group.key)}
                tile={<RoomTile color={group.dot} size={32} />}
                title={group.name}
              >
                {group.rows.map((row) => renderRow(row, true))}
              </RoomGroupCard>
            </View>
          ))}
        </View>
      ) : null}
      {vm.sections.map((section) => (
        <TodaySection
          key={section.key}
          testID={ids.section(section.key)}
          title={section.title}
        >
          {section.rows.map((row) => renderRow(row))}
        </TodaySection>
      ))}
      {vm.allDone ? (
        <Text.Body
          testID={ids.emptyDone}
          tone="secondary"
          value={t("routines.today.allDone")}
        />
      ) : null}
      {vm.done.length > 0 ? (
        <TodaySection
          collapsible={{
            onToggle: () => vm.onToggleDone(doneOpen),
            open: doneOpen,
            toggleTestID: ids.doneToggle,
          }}
          testID={ids.doneSection}
          title={vm.doneTitle}
          tone="income"
        >
          {vm.done.map((row) => renderRow(row))}
          <Text.Caption tone="secondary" value={t("routines.today.doneHint")} />
        </TodaySection>
      ) : null}
      {vm.weekGoals.length > 0 ? (
        <TodaySection
          testID={ids.weekGoal}
          title={vm.weekGoalTitle}
          tone="income"
        >
          {vm.weekGoals.map((row) => renderRow(row))}
        </TodaySection>
      ) : null}
    </View>
  );
}

export default TodayBody;
