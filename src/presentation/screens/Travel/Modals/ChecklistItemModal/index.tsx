import { AdaptiveLayout } from "@components";

import { useChecklistItemViewModel } from "./hooks";
import { Wide } from "./views";

// Spec 155 FR 19: create or edit a checklist item (two columns on the web and tablet, a bottom sheet on the phone).
function ChecklistItemModal() {
  const vm = useChecklistItemViewModel();

  return <AdaptiveLayout vm={vm} wide={Wide} />;
}

export default ChecklistItemModal;
