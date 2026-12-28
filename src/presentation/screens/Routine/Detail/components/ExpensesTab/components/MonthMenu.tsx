import { ExpenseMonthButton } from "@components";
import { useTranslation } from "@presentation/i18n";
import RoutineMenu from "@screens/Routine/components/RoutineMenu";
import routineTestIds from "@screens/Routine/testIds";

import { ExpensesTabVM } from "../hooks";

export interface MonthMenuProps {
  vm: ExpensesTabVM;
}

// Spec 187 FR 14: the month picker of the list: a button with the month and a menu with the current month and the 24 before it
// (a future month is not offered: the API answers 400 for it). A popover on the web, a sheet on the phone.
function MonthMenu({ vm }: MonthMenuProps) {
  const { t } = useTranslation();

  return (
    <RoutineMenu
      anchor={
        <ExpenseMonthButton
          label={vm.monthLabel}
          onPress={vm.onMonthMenuOpen}
          testID={routineTestIds.expenses.month}
        />
      }
      closeLabel={t("common.actions.close")}
      items={vm.monthOptions.map((option) => ({
        key: option.value,
        label: option.label,
        onPress: () => vm.onMonthChange(option.value),
        testID: routineTestIds.expenses.monthOption(option.value),
      }))}
      onClose={vm.onMonthMenuClose}
      title={t("routines.expenses.monthPicker")}
      variant="task"
      visible={vm.monthMenuOpen}
    />
  );
}

export default MonthMenu;
