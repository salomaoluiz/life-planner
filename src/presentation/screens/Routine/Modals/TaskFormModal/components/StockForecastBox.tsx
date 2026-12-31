import { PreviewPanel } from "@components";
import { useTranslation } from "@presentation/i18n";
import routineTestIds from "@screens/Routine/testIds";

export interface StockForecastBoxProps {
  // "Dog food runs out in ~6 days (30 Dec)", or empty when no link has a forecast yet.
  line: string;
  // At least one item is linked.
  linked: boolean;
}

const ids = routineTestIds.taskForm.stock;

// Spec 186 FR 22 (artboard "Web · Tarefa"): "STOCK FORECAST" under the left column: when the first linked item runs out by this
// task, or "No item linked". The panel of the 185 "NEXT DATES" (radius 14, padding 14x16, a 12/800 label, a 14/800 value).
function StockForecastBox(props: StockForecastBoxProps) {
  const { t } = useTranslation();
  let value = t("routines.stock.block.noItem");

  if (props.linked) {
    value = props.line || t("routines.stock.forecast.none");
  }

  return (
    <PreviewPanel
      hint={t("routines.stock.forecast.hint")}
      label={t("routines.stock.forecast.label")}
      testID={ids.forecast}
      value={value}
    />
  );
}

export default StockForecastBox;
