import { AdaptiveLayout } from "@components";

import { useMarkStockViewModel } from "./hooks";
import { Wide } from "./views";

// Spec 186 FR 8-9: "Mark done" of a task that asks before taking out of the stock (`routines_mark_stock`, params `routineId`,
// `taskId`, `dueDate`). A dialog on web and tablet, a bottom sheet on the phone.
function MarkStockModal() {
  const vm = useMarkStockViewModel();

  return <AdaptiveLayout vm={vm} wide={Wide} />;
}

export default MarkStockModal;
