import { View } from "react-native";

import {
  AdaptiveViewProps,
  BottomSheet,
  Button,
  DateField,
  FormColumns,
  PreviewPanel,
  SelectField,
  Text,
  TextField,
  useDensity,
} from "@components";
import Skeleton from "@components/Skeleton";
import { ROUTINE_MARK_NOTE_MAX } from "@domain/entities/routine/RoutineEntities";
import { useTranslation } from "@presentation/i18n";
import StockAskCards from "@screens/Routine/components/StockAskCards";
import { toIsoDay, toPickerDate } from "@screens/Routine/models/dates";
import routineTestIds from "@screens/Routine/testIds";

import { MarkDoneVM } from "../hooks";

const ids = routineTestIds.markDone;

// Spec 185 FR 11-13, 22 (artboards "Marcar feita", web and sheet): the dialog has the day and the person on the left, the note on
// the right and the "Next time" line under them; the phone sheet stacks them with the line in the accent text.
function Wide({ vm }: AdaptiveViewProps<MarkDoneVM>) {
  const { t } = useTranslation();
  const compact = useDensity().density === "compact";

  const doneOn = (
    <DateField
      disabled={!vm.editableDoneOn}
      error={
        vm.doneOnInvalid ? t("routines.errors.DONE_ON_INVALID") : undefined
      }
      label={t("routines.markDone.doneOn")}
      maxDate={toPickerDate(vm.doneOnRange.max)}
      minDate={toPickerDate(vm.doneOnRange.min)}
      onChange={(date) => date && vm.onDoneOnChange(toIsoDay(date))}
      testID={ids.doneOn}
      todayLabel={t("common.date.today")}
      value={toPickerDate(vm.doneOn)}
    />
  );
  const doneBy = vm.isFamily ? (
    <SelectField
      closeLabel={t("common.actions.close")}
      label={t("routines.markDone.doneBy")}
      onChange={vm.onDoneByChange}
      options={vm.doneBy.options}
      sheetTitle={t("routines.markDone.doneBy")}
      testID={ids.doneBy}
      value={vm.doneBy.value}
    />
  ) : null;
  const note = (
    <TextField
      counter={vm.noteCount}
      error={vm.noteInvalid ? t("routines.errors.NOTE_TOO_LONG") : undefined}
      helper={t("routines.markDone.noteHint")}
      label={t("routines.markDone.note")}
      maxLength={ROUTINE_MARK_NOTE_MAX}
      minLines={compact ? 3 : 4}
      multiline
      onChangeText={vm.onNoteChange}
      testID={ids.note}
      value={vm.note}
    />
  );
  const next = vm.next ? (
    <PreviewPanel
      testID={ids.next}
      value={vm.next}
      variant={compact ? "line" : "compact"}
    />
  ) : null;
  const stock =
    vm.stockCards.length > 0 ? (
      <StockAskCards
        cards={vm.stockCards}
        compact={compact}
        onQuantityChange={vm.onQuantityChange}
        onToggleSkip={vm.onToggleSkip}
      />
    ) : null;
  const error = vm.errorKey ? (
    <Text.Caption testID={ids.error} tone="expense" value={t(vm.errorKey)} />
  ) : null;

  function renderBody() {
    if (vm.isLoading) {
      return <Skeleton.Card />;
    }

    if (compact) {
      return (
        <View style={{ gap: 14 }}>
          {doneOn}
          {doneBy}
          {note}
          {next}
          {stock}
          {error}
        </View>
      );
    }

    return (
      <View style={{ gap: 20 }}>
        <FormColumns
          columnGap={24}
          left={
            <View style={{ gap: 14 }}>
              {doneOn}
              {doneBy}
            </View>
          }
          plain
          right={note}
        />
        {next}
        {stock}
        {error}
      </View>
    );
  }

  return (
    <BottomSheet
      closeLabel={t("common.actions.close")}
      footer={
        <Button.Primary
          fullWidth={compact}
          label={t("routines.markDone.confirm")}
          loading={vm.isSaving}
          onPress={vm.onSubmit}
          size={compact ? "dialog" : "footer"}
          strong
          testID={ids.confirm}
        />
      }
      footerSecondary={
        <Button.Outline
          fullWidth={compact}
          label={t("routines.markDone.cancel")}
          onPress={vm.onCancel}
          size={compact ? "dialog" : "footer"}
          strong
          testID={ids.cancel}
        />
      }
      frame="markDone"
      onClose={vm.onCancel}
      presentation="inline"
      size="form"
      subtitle={compact ? vm.taskName : undefined}
      testID={ids.screen}
      title={compact ? t("routines.markDone.confirm") : vm.title}
      visible
    >
      {renderBody()}
    </BottomSheet>
  );
}

export default Wide;
