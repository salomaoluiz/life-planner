import { BottomSheet, Button, Chip, ChipGroup } from "@components";
import { useTranslation } from "@presentation/i18n";

export interface RoutineFilterProps {
  filter: RoutineFilterVM;
  // The phone opens it from the icon button of the header, so no trigger chip.
  hideTrigger?: boolean;
  // The id of the trigger chip; the sheet and the apply button derive from it.
  testID: string;
}

export interface RoutineFilterVM {
  label: string;
  onApply: () => void;
  onChange: (value: string[]) => void;
  onClose: () => void;
  onOpen: () => void;
  open: boolean;
  options: { label: string; testID: string; value: string }[];
  selected: string[];
}

// Specs 178 and 179: "Routines: all" opens a multi-select of the routines present in the read; it filters on the
// client and resets when the screen loses focus.
function RoutineFilter({ filter, hideTrigger, testID }: RoutineFilterProps) {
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
          testID={testID}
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
            testID={`${testID}.apply`}
          />
        }
        onClose={filter.onClose}
        size="dialog"
        testID={`${testID}.sheet`}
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
