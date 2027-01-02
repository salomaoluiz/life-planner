import { DayDetailPanel, DaySheet, SurfaceBlock } from "@components";
import { useTranslation } from "@presentation/i18n";
import HistoryDayComments from "@screens/Routine/TaskHistory/components/HistoryDayComments";
import { RoutineTaskHistoryVM } from "@screens/Routine/TaskHistory/hooks";
import { HistoryDayDetailUI } from "@screens/Routine/TaskHistory/models/RoutineTaskHistoryUIModel";
import routineTestIds from "@screens/Routine/testIds";

export interface HistoryDayDetailProps {
  date: null | string;
  detail: HistoryDayDetailUI | null;
  variant: "card" | "sheet";
  vm: RoutineTaskHistoryVM;
}

const ids = routineTestIds.history;

// The detail of one day: a card next to the calendar on the web, a bottom sheet on the phone. The buttons come from the
// `actions` the API allows (Undo, Mark done, Skip); the sheet adds Close.
function HistoryDayDetail({
  date,
  detail,
  variant,
  vm,
}: HistoryDayDetailProps) {
  const { t } = useTranslation();

  if (!date || !detail) {
    return null;
  }

  const sheet = variant === "sheet";
  const actions = [
    ...(detail.canMarkDone
      ? [
          {
            key: "markDone",
            kind: "ink" as const,
            label: t("routines.history.day.markDone"),
            onPress: () => vm.onMarkDone(date),
            testID: ids.dayMarkDone,
          },
        ]
      : []),
    ...(detail.canMarkDone
      ? [
          {
            key: "markNote",
            kind: "outline" as const,
            label: t("routines.markDone.confirmNote"),
            onPress: () => vm.onMarkNote(date),
            testID: ids.dayMarkNote,
          },
        ]
      : []),
    ...(detail.canEditNote
      ? [
          {
            key: "editNote",
            kind: "outline" as const,
            label: t("routines.history.day.editNote"),
            onPress: () => vm.onMarkNote(date),
            testID: ids.dayEditNote,
          },
        ]
      : []),
    ...(detail.goal?.canLog
      ? [
          {
            key: "goalEntries",
            kind: "ink" as const,
            label: t("routines.goal.dayEntries"),
            onPress: () => vm.onGoalEntries(date, detail.goal?.step ?? 1),
            testID: ids.dayGoalEntries,
          },
        ]
      : []),
    ...(detail.canSkip
      ? [
          {
            key: "skip",
            kind: "outline" as const,
            label: t("routines.history.day.skip"),
            onPress: () => vm.onSkip(date),
            testID: ids.daySkip,
          },
        ]
      : []),
    ...(detail.canUndo
      ? [
          {
            key: "undo",
            kind: "outline" as const,
            label: t("routines.history.day.undo"),
            onPress: () => vm.onUndo(date),
            testID: ids.dayUndo,
          },
        ]
      : []),
    ...(sheet
      ? [
          {
            key: "close",
            kind: "ink" as const,
            label: t("routines.history.day.close"),
            onPress: vm.onCloseDay,
            testID: ids.dayClose,
          },
        ]
      : []),
  ];
  const panel = (
    <DayDetailPanel
      actions={actions}
      doer={detail.doer}
      extras={detail.extras.map((extra) => ({
        testID: extra.key === "note" ? ids.note(date) : ids.late(date),
        text: extra.text,
      }))}
      inPlaceOf={detail.inPlaceOf}
      kicker={sheet ? detail.kicker : detail.dateLabel}
      lines={detail.lines}
      note={detail.windowNote ?? detail.readOnlyNote}
      testID={sheet ? undefined : ids.dayDetail}
      title={detail.title}
      titleTone={detail.titleTone}
      variant={variant}
    >
      <HistoryDayComments
        count={
          vm.model?.history.days.find((day) => day.date === date)?.comments
            ?.count ?? 0
        }
        date={date}
        meId={vm.meId ?? ""}
        onOpen={vm.onOpenComments}
        taskId={vm.taskId}
      />
    </DayDetailPanel>
  );

  if (sheet) {
    return (
      <DaySheet
        accessibilityLabel={detail.kicker}
        closeLabel={t("routines.history.day.close")}
        onClose={vm.onCloseDay}
        testID={ids.dayDetail}
        visible
      >
        {panel}
      </DaySheet>
    );
  }

  return <SurfaceBlock gap={8}>{panel}</SurfaceBlock>;
}

export default HistoryDayDetail;
