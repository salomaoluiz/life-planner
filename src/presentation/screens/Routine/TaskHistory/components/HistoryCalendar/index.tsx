import {
  DayCell,
  DayLegend,
  MonthCalendar,
  SurfaceBlock,
  Text,
} from "@components";
import { useTranslation } from "@presentation/i18n";
import { RoutineTaskHistoryVM } from "@screens/Routine/TaskHistory/hooks";
import routineTestIds from "@screens/Routine/testIds";

export interface HistoryCalendarProps {
  compact?: boolean;
  // The day the card shows as selected (the web preselects the newest closed one; the phone none).
  selected: null | string;
  vm: RoutineTaskHistoryVM;
}

const ids = routineTestIds.history;

// The calendar card: month arrows, the grid of day cells, the legend and, on the phone, the helper line.
function HistoryCalendar({ compact, selected, vm }: HistoryCalendarProps) {
  const { t } = useTranslation();
  const model = vm.model;

  if (!model) {
    return null;
  }

  return (
    <SurfaceBlock
      gap={compact ? 10 : 14}
      testID={ids.calendar}
      variant={compact ? "phoneTight" : "web"}
    >
      <MonthCalendar
        compact={compact}
        month={model.history.month}
        nextDisabled={model.nextDisabled}
        nextLabel={t("routines.history.calendar.next")}
        nextTestID={ids.monthNext}
        onNext={vm.onNextMonth}
        onPrev={vm.onPrevMonth}
        prevDisabled={model.prevDisabled}
        prevLabel={t("routines.history.calendar.prev")}
        prevTestID={ids.monthPrev}
        renderDay={(date) => {
          const cell = model.cell(date);

          return (
            <DayCell
              accessibilityLabel={cell.accessibilityLabel}
              commentsTestID={ids.dayComments(date)}
              compact={compact}
              day={cell.day}
              hasComments={!!cell.comments}
              look={cell.look}
              onPress={cell.selectable ? () => vm.onSelect(date) : undefined}
              selected={selected === date}
              short={cell.short}
              testID={ids.day(date)}
              today={date === model.history.today}
            />
          );
        }}
        testID={ids.calendarGrid}
        title={model.calendarTitle}
        titleTestID={ids.monthTitle}
        weekdayLabels={model.weekdayLabels}
      />
      <DayLegend compact={compact} items={model.legend} testID={ids.legend} />
      {compact ? (
        <Text.Caption
          size={11}
          tone="secondary"
          value={t("routines.history.calendar.hint")}
          weight="600"
        />
      ) : null}
    </SurfaceBlock>
  );
}

export default HistoryCalendar;
