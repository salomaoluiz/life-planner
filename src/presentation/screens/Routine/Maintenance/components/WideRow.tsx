import {
  Button,
  LastNextCell,
  MaintenanceRow,
  RoomBadge,
  RoomTile,
} from "@components";
import { useTranslation } from "@presentation/i18n";
import StockLines from "@screens/Routine/components/StockLines";
import routineTestIds from "@screens/Routine/testIds";

import { MaintenanceVM } from "../hooks";
import { MaintenanceRowUI } from "../models/maintenanceRows";
import RowMenu from "./RowMenu";

export interface WideRowProps {
  row: MaintenanceRowUI;
  vm: MaintenanceVM;
}

const ids = routineTestIds.maintenance;

// "Web · Manutenção": the 40 px room tile, the name, the room badge and the meta line, the last and next cells, "Mark
// done" and the overflow. A read-only family has no write button.
function WideRow({ row, vm }: WideRowProps) {
  const { t } = useTranslation();
  const canMark = !row.readOnly && row.dueDate !== null;

  return (
    <MaintenanceRow
      actions={
        <>
          {canMark ? (
            <Button.Primary
              label={t("routines.maintenance.markDone")}
              onPress={() => vm.onMarkDone(row)}
              size="mark"
              strong
              testID={ids.markDone(row.taskId)}
            />
          ) : null}
          <RowMenu row={row} vm={vm} />
        </>
      }
      badge={<RoomBadge color={row.room.dot} label={row.room.name} />}
      last={
        <LastNextCell
          label={t("routines.maintenance.lastDone")}
          sub={row.last.sub}
          testID={ids.last(row.taskId)}
          value={row.last.value}
        />
      }
      meta={row.meta}
      next={
        <LastNextCell
          label={t("routines.maintenance.next")}
          sub={row.next.sub}
          testID={ids.next(row.taskId)}
          tone={row.next.tone}
          value={row.next.value}
        />
      }
      stock={
        <StockLines
          items={row.stockItems}
          left
          mode={row.stockMode}
          taskId={row.taskId}
          testIDs={ids}
        />
      }
      testID={ids.row(row.taskId)}
      tile={<RoomTile color={row.room.dot} icon={row.room.icon} />}
      title={row.name}
    />
  );
}

export default WideRow;
