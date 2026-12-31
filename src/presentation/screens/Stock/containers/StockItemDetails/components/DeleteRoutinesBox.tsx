import { WarnPanel } from "@components";
import { useTranslation } from "@presentation/i18n";
import pluralKey from "@presentation/i18n/pluralKey";

import { joinNames } from "../models/routineTaskRows";
import stockItemDetailsTestIds from "../testIds";

export interface DeleteRoutinesBoxProps {
  // How many tasks use the item (the count of the detail read).
  count: number;
  item: string;
  // The names of the tasks that take the item out of the stock.
  names: string[];
}

// Spec 186 FR 24 (artboard "Web · Estoque", delete dialog): "2 routine tasks use this item" and who stops taking it out.
function DeleteRoutinesBox(props: DeleteRoutinesBoxProps) {
  const { t } = useTranslation();
  const count = props.count;

  if (count === 0) {
    return null;
  }

  return (
    <WarnPanel
      body={t(pluralKey("stock.routines.delete.body", count), {
        item: props.item,
        names: joinNames(props.names, t("routines.stock.toast.and")),
      })}
      testID={stockItemDetailsTestIds.deleteRoutines}
      title={t(pluralKey("stock.routines.delete.title", count), { count })}
      tone="confirm"
    />
  );
}

export default DeleteRoutinesBox;
