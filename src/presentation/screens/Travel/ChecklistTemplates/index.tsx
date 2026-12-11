import { AdaptiveLayout } from "@components";

import { useChecklistTemplatesViewModel } from "./hooks";
import { Wide } from "./views";

// Spec 155 FR 20: the owner's checklist templates, with the editor (a section of Trips).
function ChecklistTemplates() {
  const vm = useChecklistTemplatesViewModel();

  return <AdaptiveLayout vm={vm} wide={Wide} />;
}

export default ChecklistTemplates;
