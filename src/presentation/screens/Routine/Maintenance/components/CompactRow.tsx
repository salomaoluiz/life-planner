import { Button, LastNextCell, MaintenanceRow } from "@components";
import { NO_ROOM_COLOR } from "@domain/services/routine/roomTint";
import { useTranslation } from "@presentation/i18n";
import StockLines from "@screens/Routine/components/StockLines";
import routineTestIds from "@screens/Routine/testIds";

import { MaintenanceVM } from "../hooks";
import { MaintenanceRowUI } from "../models/maintenanceRows";
import RowMenu from "./RowMenu";

export interface CompactRowProps {
  row: MaintenanceRowUI;
  vm: MaintenanceVM;
}

const ids = routineTestIds.maintenance;

// "Celular · Manutenção": a card with the room dot, the name, "Room · every 3 months", the last line over the next line and the
// "Done" button (the overflow sits next to it: the artboard has no menu, the actions still need one).
function CompactRow({ row, vm }: CompactRowProps) {
  const { t } = useTranslation();
  const canMark = !row.readOnly && row.dueDate !== null;

  return (
    <MaintenanceRow
      actions={
        <>
          {canMark ? (
            <Button.Primary
              accessibilityLabel={t("routines.maintenance.markDone")}
              label={t("routines.maintenance.markDoneShort")}
              onPress={() => vm.onMarkDone(row)}
              size="mark"
              strong
              testID={ids.markDone(row.taskId)}
            />
          ) : null}
          <RowMenu row={row} vm={vm} />
        </>
      }
      compact
      dotColor={row.room.dot ?? NO_ROOM_COLOR}
      last={
        <LastNextCell
          compact
          label={t("routines.maintenance.lastDone")}
          muted
          testID={ids.last(row.taskId)}
          value={row.lastCompact}
        />
      }
      meta={row.metaCompact}
      next={
        <LastNextCell
          compact
          label={t("routines.maintenance.next")}
          testID={ids.next(row.taskId)}
          tone={row.nextCompact.tone}
          value={row.nextCompact.value}
        />
      }
      stock={
        <StockLines
          compact
          items={row.stockItems}
          taskId={row.taskId}
          testIDs={ids}
        />
      }
      testID={ids.row(row.taskId)}
      title={row.name}
    />
  );
}

export default CompactRow;
