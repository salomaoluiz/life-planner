import { View } from "react-native";

import {
  AdaptiveViewProps,
  BottomSheet,
  Button,
  Callout,
  ConfirmDialog,
  FormColumns,
  IconTile,
  Text,
  TextField,
  useDensity,
  WarnPanel,
} from "@components";
import Skeleton from "@components/Skeleton";
import { useKitTheme } from "@components/utils/useKitTheme";
import { useTranslation } from "@presentation/i18n";
import pluralKey from "@presentation/i18n/pluralKey";
import FrequencyKindButtons from "@screens/Routine/components/FrequencyKindButtons";
import { toIsoDay } from "@screens/Routine/models/dates";
import routineTestIds from "@screens/Routine/testIds";

import AssigneeChips from "../components/AssigneeChips";
import AssignModeSwitch from "../components/AssignModeSwitch";
import DateRangeFields from "../components/DateRangeFields";
import ExpensePlanCard from "../components/ExpensePlanCard";
import FloatingModeCard from "../components/FloatingModeCard";
import FrequencyFields from "../components/FrequencyFields";
import GoalFields from "../components/GoalFields";
import MaintenanceCard from "../components/MaintenanceCard";
import NextDatesPreview from "../components/NextDatesPreview";
import RoomField from "../components/RoomField";
import RotationFields from "../components/RotationFields";
import RotationNextTurns from "../components/RotationNextTurns";
import StockBlock from "../components/StockBlock";
import StockForecastBox from "../components/StockForecastBox";
import TaskLoadBox from "../components/TaskLoadBox";
import TaskSummaryBox from "../components/TaskSummaryBox";
import TimeOfDayField from "../components/TimeOfDayField";
import WeightField from "../components/WeightField";
import { TaskFormVM } from "../hooks";

const ids = routineTestIds.task;
// Spec 175: the artboard dialog of the rotation is 1060 wide (the 173 form was 1000); spec 185: the task form with the room and the
// cards is 1040.
const DIALOG_WIDTH = 1060;
const DIALOG_WIDTH_TASK = 1040;

function Wide({ vm }: AdaptiveViewProps<TaskFormVM>) {
  const { t } = useTranslation();
  const { spacing } = useKitTheme();
  const compact = useDensity().density === "compact";
  const showErrors = vm.triedSave;
  const { state } = vm;
  const column = { gap: spacing.md };
  const once = state.frequency === "once";
  const ownerName =
    vm.routine && vm.routine.owner.name !== ""
      ? vm.routine.owner.name
      : t("routines.form.personal");

  function nameError() {
    if (vm.nameTaken) {
      return t("routines.errors.TASK_NAME_TAKEN");
    }

    return showErrors && vm.errors.name ? t("routines.task.name") : undefined;
  }

  function renderRange() {
    if (once) {
      return null;
    }

    if (compact && !vm.rangeOpen && !vm.floating) {
      return (
        <View
          style={{
            alignItems: "center",
            flexDirection: "row",
            gap: spacing.xs,
          }}
        >
          <Text.Caption
            testID={ids.scheduleLine}
            tone="secondary"
            value={t("routines.task.scheduleLine", {
              end: state.endDate
                ? state.endDate
                : t("routines.task.scheduleNoEnd"),
              start:
                state.startDate === vm.today
                  ? t("routines.task.scheduleToday")
                  : state.startDate,
            })}
          />
          <Button.Ghost
            inline
            label={t("routines.task.change")}
            onPress={vm.onRangeToggle}
          />
        </View>
      );
    }

    return (
      <DateRangeFields
        endDate={state.endDate}
        error={showErrors && vm.errors.dates}
        // Spec 185: "Starts on" is in the card of "Count from the last time done" (the phone keeps its schedule line).
        hideStart={vm.floating || (!compact && vm.canCountFromLastDone)}
        onEndChange={(date) => vm.onEndChange(date ? toIsoDay(date) : "")}
        onStartChange={(date) => {
          if (date) {
            vm.onStartChange(toIsoDay(date));
          }
        }}
        startDate={state.startDate}
      />
    );
  }

  const nameField = (
    <TextField
      error={nameError()}
      label={t("routines.task.name")}
      maxLength={80}
      onChangeText={vm.onNameChange}
      testID={ids.name}
      value={state.name}
    />
  );
  const roomField = (
    <RoomField
      choices={vm.roomChoices}
      onChange={vm.onRoomChange}
      onManage={vm.onManageRooms}
      phone={compact}
      value={vm.roomId}
    />
  );
  // Spec 185 FR 10, 15, 18: the cards of the schedule and the maintenance choice, and the "NEXT DATES" panel.
  const scheduleCards = (
    <>
      <FloatingModeCard
        compact={compact}
        disabled={!vm.canCountFromLastDone}
        lastDoneBefore={state.lastDoneBefore}
        lastDoneError={vm.lastDoneError}
        onLastDoneChange={vm.onLastDoneChange}
        onStartChange={vm.onStartChange}
        onToggle={vm.onScheduleModeChange}
        startDate={state.startDate}
        value={vm.floating}
      />
      <MaintenanceCard
        chosen={vm.maintenanceChosen}
        compact={compact}
        onAutomatic={vm.onMaintenanceAutomatic}
        onToggle={vm.onMaintenanceChange}
        value={vm.maintenanceValue}
      />
      <NextDatesPreview
        compact={compact}
        hint={vm.nextDates.hint}
        value={vm.nextDates.value}
      />
    </>
  );
  // Spec 188 FR 1: the "Recurring expense" card below the schedule (only for the repeats that can carry a plan).
  const expensePlanCard = vm.expensePlan.shown ? (
    <ExpensePlanCard
      categoryNodes={vm.expensePlan.categoryNodes}
      compact={compact}
      currency={vm.expensePlan.currency}
      endedLastValue={vm.expensePlan.endedLastValue}
      endedReasonKey={vm.expensePlan.endedReasonKey}
      errorKey={vm.expensePlan.errorKey}
      form={vm.expensePlan.form}
      invalid={vm.expensePlan.invalid}
      onChange={vm.onPlanChange}
      onNewPlan={vm.onPlanNew}
      preview={vm.expensePlan.preview}
      sourceOptions={vm.expensePlan.sourceOptions}
      taskName={state.name}
    />
  ) : null;
  // Spec 191 FR 1: the "Quantity goal" card (right column of the web form, after "Time" on the phone).
  const goalCard = (
    <GoalFields
      amount={state.goalAmount}
      amountError={vm.goal.amountError}
      changeHint={vm.goal.changeHint}
      compact={compact}
      labelError={vm.goal.labelError}
      onAmountChange={vm.onGoalAmountChange}
      onStepChange={vm.onGoalStepChange}
      onToggle={vm.onGoalToggle}
      onUnitChange={vm.onGoalUnitChange}
      onUnitLabelChange={vm.onGoalUnitLabelChange}
      personalOnly={vm.goal.personalOnly}
      step={state.goalStep}
      stepError={vm.goal.stepError}
      unit={state.goalUnit}
      unitChanged={vm.goal.unitChanged}
      unitLabel={state.goalUnitLabel}
      value={state.goalOn}
    />
  );
  const noteField = (
    <TextField
      counter={`${state.notes.length}/1000`}
      error={
        showErrors && vm.errors.notes ? t("routines.task.note") : undefined
      }
      label={t("routines.task.note")}
      maxLength={1000}
      minLines={2}
      multiline
      onChangeText={vm.onNotesChange}
      testID={ids.note}
      value={state.notes}
    />
  );
  const assignMode = vm.isFamily ? (
    <AssignModeSwitch
      disabledReason={vm.rotationDisabledReason}
      onChange={vm.onAssignModeChange}
      value={state.assignMode}
    />
  ) : null;
  const assignees =
    vm.isFamily && !vm.isRotation ? (
      <AssigneeChips
        members={vm.members}
        onChange={vm.onAssigneesChange}
        value={state.assigneeIds}
      />
    ) : null;
  const rotationFields = vm.isRotation ? (
    <RotationFields
      candidates={vm.rotationCandidates}
      compact={compact}
      error={vm.rotationError}
      members={vm.rotationMembers}
      onAdd={vm.onRotationAdd}
      onOrderChange={vm.onRotationOrderChange}
      onRemove={vm.onRotationRemove}
      onStartChange={vm.onRotationStartChange}
      onUnitChange={vm.onRotationUnitChange}
      startId={state.rotationStartId}
      startOptions={vm.rotationStartOptions}
      unit={state.rotationUnit}
      unitOptions={vm.unitOptions}
    />
  ) : null;
  const rotationNext = vm.isRotation ? (
    <RotationNextTurns compact={compact} turns={vm.rotationNext} />
  ) : null;
  // Spec 176 FR 11: the weight (below the assignees) and the "Task load" box with its note; family routines only.
  const weightField = vm.showWeight ? (
    <WeightField
      compact={compact}
      onChange={vm.onWeightChange}
      value={vm.weight}
    />
  ) : null;
  const loadBox = vm.showWeight ? (
    <TaskLoadBox compact={compact} load={vm.taskLoad} weight={vm.weight} />
  ) : null;
  const loadNote = vm.showWeight ? (
    <Callout tone="warning">
      <Text.Caption
        testID={routineTestIds.taskForm.loadNote}
        tone="warning"
        value={t("routines.tasks.form.load.note")}
      />
    </Callout>
  ) : null;
  // Spec 186 FR 3-6, 22: "Consumes from stock" under the maintenance card (the end of the phone sheet) and "STOCK FORECAST" at the
  // bottom of the left column.
  const stockBlock = (
    <StockBlock
      canAdd={vm.stock.canAdd}
      compact={compact}
      errorText={vm.stock.errorText}
      isEmpty={vm.stock.isEmpty}
      mode={vm.stock.mode}
      onAdd={vm.onStockAdd}
      onModeChange={vm.onStockModeChange}
      onQuantityChange={vm.onStockQuantityChange}
      onRemove={vm.onStockRemove}
      owner={ownerName}
      pickable={vm.stock.pickable}
      rows={vm.stock.rows}
    />
  );
  const stockForecast = compact ? null : (
    <StockForecastBox
      line={vm.stock.forecastLine}
      linked={vm.stock.rows.length > 0}
    />
  );
  const timeField = (
    <TimeOfDayField
      choice={state.timeChoice}
      error={showErrors && vm.errors.time}
      onChoiceChange={vm.onTimeChoiceChange}
      onPeriodChange={vm.onPeriodChange}
      onTimeChange={vm.onTimeTextChange}
      period={state.period}
      time={state.timeText}
    />
  );
  const frequency = (
    <>
      <FrequencyKindButtons
        disabledKinds={state.goalOn ? ["once", "timesPerWeek"] : []}
        onChange={vm.onFrequencyChange}
        value={state.frequency}
      />
      {vm.goal.frequencyHint ? (
        <Text.Caption
          tone="secondary"
          value={t("routines.goal.frequencyHint")}
        />
      ) : null}
      {vm.isEditing && vm.markCount > 0 ? (
        <Text.Caption
          testID={routineTestIds.taskForm.scheduleHint}
          tone="secondary"
          value={t("routines.tasks.form.scheduleHint")}
        />
      ) : null}
      <FrequencyFields
        onEveryIntervalChange={vm.onEveryIntervalChange}
        onEveryUnitChange={vm.onEveryUnitChange}
        onOnceDateChange={(date) => {
          if (date) {
            vm.onStartChange(toIsoDay(date));
          }
        }}
        onTimesChange={vm.onTimesChange}
        onWeekdaysChange={vm.onWeekdaysChange}
        onWeeksChange={vm.onWeeksChange}
        state={state}
      />
      {showErrors && (vm.errors.weekdays || vm.errors.interval) ? (
        <Text.Caption
          tone="expense"
          value={t("routines.errors.FREQUENCY_INVALID")}
        />
      ) : null}
      {renderRange()}
    </>
  );
  // Two columns on web and tablet: the left one is what the task is, the right one when it happens.
  // With Rotation the left column is who (name, mode, unit, order, start) and the right one when (frequency, time, the
  // next turns and the hint), as in the artboard "Web · Tarefa com rodízio".
  const left = vm.isRotation ? (
    <View style={column}>
      {nameField}
      {roomField}
      {assignMode}
      {rotationFields}
      {weightField}
      {noteField}
      {stockForecast}
    </View>
  ) : (
    <View style={column}>
      {nameField}
      {roomField}
      {noteField}
      {assignMode}
      {assignees}
      {weightField}
      {timeField}
      {stockForecast}
    </View>
  );
  const right = vm.isRotation ? (
    <View style={column}>
      {frequency}
      {scheduleCards}
      {expensePlanCard}
      {stockBlock}
      {timeField}
      <TaskSummaryBox detail={vm.detailLine} summary={vm.summaryLine} />
      {loadBox}
      {loadNote}
      {rotationNext}
    </View>
  ) : (
    <View style={column}>
      {frequency}
      {scheduleCards}
      {goalCard}
      {expensePlanCard}
      {stockBlock}
      <TaskSummaryBox detail={vm.detailLine} summary={vm.summaryLine} />
      {loadBox}
      {loadNote}
    </View>
  );
  // One column on the phone, in the order of the sheet artboard: the sticky footer carries the summary.
  const stacked = (
    <View style={column}>
      {nameField}
      {roomField}
      {frequency}
      {scheduleCards}
      {expensePlanCard}
      {assignMode}
      {assignees}
      {rotationFields}
      {rotationNext}
      {weightField}
      {loadBox}
      {loadNote}
      {timeField}
      {goalCard}
      {noteField}
      {stockBlock}
    </View>
  );

  function renderBody() {
    if (vm.isLoading || !vm.routine) {
      return <Skeleton.Card />;
    }

    return (
      <View style={column}>
        {compact ? (
          stacked
        ) : (
          <FormColumns left={left} plain={!vm.isRotation} right={right} />
        )}
        {vm.formError ? (
          <Text.Caption
            testID={ids.error}
            tone="expense"
            value={t(vm.formError)}
          />
        ) : null}
      </View>
    );
  }

  return (
    <>
      <BottomSheet
        closeLabel={t("common.actions.close")}
        footer={
          <View style={{ gap: spacing.xs }}>
            {compact ? (
              <Text.Caption
                numberOfLines={2}
                testID={ids.summary}
                tone="secondary"
                value={vm.summaryLine}
              />
            ) : null}
            <Button.Primary
              fullWidth
              label={t(
                vm.isEditing ? "routines.task.save" : "routines.task.create",
              )}
              loading={vm.isSaving}
              onPress={vm.onSave}
              size="lg"
              testID={ids.save}
            />
          </View>
        }
        footerSecondary={
          <Button.Secondary
            fullWidth
            label={t("routines.task.cancel")}
            onPress={vm.onClose}
            size="lg"
            testID={ids.cancel}
          />
        }
        footerStart={
          vm.isEditing ? (
            <View
              style={{ flexDirection: "row", gap: spacing.md }}
              testID={ids.options}
            >
              <Button.Ghost
                inline
                label={t("routines.task.archive")}
                onPress={vm.onArchive}
                testID={ids.archive}
              />
              <Button.Ghost
                inline
                label={t("routines.task.delete")}
                onPress={vm.onDeleteRequest}
                testID={ids.delete}
                tone="expense"
              />
            </View>
          ) : undefined
        }
        leading={
          vm.routine ? (
            <IconTile
              color={vm.routine.color}
              name={vm.routine.icon}
              size="md"
            />
          ) : undefined
        }
        onClose={vm.onClose}
        presentation="inline"
        size="form"
        subtitle={
          vm.routine
            ? t("routines.task.subtitle", {
                owner: ownerName,
                routine: vm.routine.name,
              })
            : undefined
        }
        title={t(
          vm.isEditing ? "routines.task.title.edit" : "routines.task.title.new",
        )}
        visible
        wideMaxWidth={vm.isRotation ? DIALOG_WIDTH : DIALOG_WIDTH_TASK}
      >
        {renderBody()}
      </BottomSheet>
      {vm.confirmDelete ? (
        <ConfirmDialog
          cancelLabel={t("common.actions.cancel")}
          closeLabel={t("common.actions.close")}
          confirmLabel={t("routines.delete.confirm")}
          extra={
            vm.linkedExpenseCount > 0 ? (
              <WarnPanel
                lines={[
                  {
                    testID: ids.deleteLinkedExpenses,
                    text: t(
                      pluralKey(
                        "routines.delete.taskLinkedExpenses",
                        vm.linkedExpenseCount,
                      ),
                      { count: vm.linkedExpenseCount },
                    ),
                  },
                ]}
                tone="confirm"
              />
            ) : undefined
          }
          message={[
            vm.markCount > 0
              ? t("routines.delete.taskMessageWithMarks", {
                  marks: vm.markCount,
                  name: state.name,
                })
              : t("routines.task.deleteMessage"),
            // Spec 190 FR 23: "N marks and M comments will be deleted."
            ...(vm.commentCount > 0
              ? [
                  t("routines.delete.counts", {
                    comments: vm.commentCount,
                    marks: vm.markCount,
                  }),
                ]
              : []),
          ].join(" ")}
          onCancel={vm.onDeleteCancel}
          onConfirm={vm.onDeleteConfirm}
          testID={ids.deleteConfirm}
          title={t("routines.task.deleteTitle", { name: state.name })}
          visible
        />
      ) : null}
    </>
  );
}

export default Wide;
