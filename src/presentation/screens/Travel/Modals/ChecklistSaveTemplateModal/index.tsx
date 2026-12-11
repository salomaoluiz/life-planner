import { AdaptiveLayout } from "@components";

import { useChecklistSaveTemplateViewModel } from "./hooks";
import { Wide } from "./views";

// Spec 155 FR 13 and section 8: "Save as template" (a small dialog on the web, a bottom sheet on the phone).
function ChecklistSaveTemplateModal() {
  const vm = useChecklistSaveTemplateViewModel();

  return <AdaptiveLayout vm={vm} wide={Wide} />;
}

export default ChecklistSaveTemplateModal;
