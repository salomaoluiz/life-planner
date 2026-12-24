import { BottomSheet, Button, Chip, ChipGroup } from "@components";
import { useTranslation } from "@presentation/i18n";
import routineTestIds from "@screens/Routine/testIds";
import { RoutineWeekVM } from "@screens/Routine/Week/hooks/useRoutineWeekViewModel";

export interface RoutineFilterProps {
  filter: RoutineWeekVM["filter"];
  // The phone opens it from the icon button of the header, so no trigger chip.
  hideTrigger?: boolean;
}

const ids = routineTestIds.week;

// Spec 178 FR 2: "Routines: all" opens a multi-select of the routines present in the week; it filters on the client and
// resets when the screen loses focus.
function RoutineFilter({ filter, hideTrigger }: RoutineFilterProps) {
  const { t } = useTranslation();

  if (filter.options.length === 0) {
    return null;
  }

  return (
    <>
      {hideTrigger ? null : (
        <Chip
          label={filter.label}
          onPress={filter.onOpen}
          selected={false}
          testID={ids.filter}
          trailingIcon="chevron-down"
          variant="ink"
        />
      )}
      <BottomSheet
        closeLabel={t("common.actions.close")}
        footer={
          <Button.Primary
            label={t("routines.week.filter.apply")}
            onPress={filter.onApply}
            testID={`${ids.filter}.apply`}
          />
        }
        onClose={filter.onClose}
        size="dialog"
        testID={`${ids.filter}.sheet`}
        title={t("routines.week.filter.title")}
        visible={filter.open}
      >
        <ChipGroup
          layout="wrap"
          mode="multiple"
          onChange={filter.onChange}
          options={filter.options.map((option) => ({
            label: option.label,
            testID: option.testID,
            value: option.value,
          }))}
          value={filter.selected}
        />
      </BottomSheet>
    </>
  );
}

export default RoutineFilter;
