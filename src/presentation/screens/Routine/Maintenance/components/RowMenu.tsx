import { useState } from "react";

import { IconButton } from "@components";
import { useTranslation } from "@presentation/i18n";
import RoutineMenu from "@screens/Routine/components/RoutineMenu";
import routineTestIds from "@screens/Routine/testIds";

import { MaintenanceVM } from "../hooks";
import { MaintenanceRowUI } from "../models/maintenanceRows";

export interface RowMenuProps {
  row: MaintenanceRowUI;
  vm: MaintenanceVM;
}

const ids = routineTestIds.maintenance;
const MENU_SIZE = 40;
const MENU_RADIUS = 10;
const MENU_GLYPH = 16;

// Spec 185 FR 21: the overflow of a row: Skip this time, View history, Edit task, Open routine. A read-only family keeps the
// two reads. The menu closes by its backdrop (trap 12: the anchor does not toggle it).
function RowMenu({ row, vm }: RowMenuProps) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const canWrite = !row.readOnly;
  const items = [
    ...(canWrite && row.dueDate !== null
      ? [
          {
            key: "skip",
            label: t("routines.maintenance.menu.skip"),
            onPress: () => vm.onSkip(row),
            testID: ids.menuSkip(row.taskId),
          },
        ]
      : []),
    {
      key: "history",
      label: t("routines.maintenance.menu.history"),
      onPress: () => vm.onViewHistory(row),
      testID: ids.menuHistory(row.taskId),
    },
    ...(canWrite
      ? [
          {
            key: "edit",
            label: t("routines.maintenance.menu.edit"),
            onPress: () => vm.onEdit(row),
            testID: ids.menuEdit(row.taskId),
          },
        ]
      : []),
    {
      key: "routine",
      label: t("routines.maintenance.menu.openRoutine"),
      onPress: () => vm.onOpenRoutine(row),
      testID: ids.menuRoutine(row.taskId),
    },
  ];

  return (
    <RoutineMenu
      anchor={
        <IconButton
          accessibilityLabel={t("routines.maintenance.menuA11y", {
            name: row.name,
          })}
          cornerRadius={MENU_RADIUS}
          diameter={MENU_SIZE}
          name="dots-vertical"
          onPress={() => setOpen(true)}
          size={MENU_GLYPH}
          testID={ids.menu(row.taskId)}
          variant="outlined"
        />
      }
      closeLabel={t("common.actions.close")}
      items={items}
      onClose={() => setOpen(false)}
      title={row.name}
      visible={open}
    />
  );
}

export default RowMenu;
