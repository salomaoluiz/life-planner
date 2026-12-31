import { Card, StockRoutineRow, Text, WarnPanel } from "@components";
import { useTranslation } from "@presentation/i18n";

import { RoutineTaskRowUI } from "../models/routineTaskRows";
import stockItemDetailsTestIds from "../testIds";

export interface RoutineTasksCardProps {
  // "By the routines it runs out in ~3 days (27 Dec).", empty when the forecast does not come from the routines.
  note: string;
  onOpen: (row: RoutineTaskRowUI) => void;
  rows: RoutineTaskRowUI[];
}

const ids = stockItemDetailsTestIds;

// Spec 186 FR 22 (artboard "Web · Estoque"): "Used in routines": a row per task that takes the item out of the stock (the dot of its
// routine, "<task> · <routine>", "200 g · every day") that opens the task, and the amber note about when the routines run it out.
function RoutineTasksCard(props: RoutineTasksCardProps) {
  const { t } = useTranslation();

  return (
    <Card testID={ids.routineTasks}>
      <Text.Heading value={t("stock.routines.title")} />
      {props.rows.map((row) => (
        <StockRoutineRow
          dotColor={row.dotColor}
          key={row.taskId}
          label={row.label}
          onPress={() => props.onOpen(row)}
          testID={ids.routineTask(row.taskId)}
          trailing={row.trailing}
        />
      ))}
      {props.note ? (
        <WarnPanel body={props.note} testID={ids.routineForecast} tone="note" />
      ) : null}
    </Card>
  );
}

export default RoutineTasksCard;
