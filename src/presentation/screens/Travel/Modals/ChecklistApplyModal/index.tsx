import { AdaptiveLayout } from "@components";

import { useChecklistApplyViewModel } from "./hooks";
import { Wide } from "./views";

// Spec 155 section 8: "Start with a template" (two columns on the web and tablet, a full-height sheet on the phone).
function ChecklistApplyModal() {
  const vm = useChecklistApplyViewModel();

  return <AdaptiveLayout vm={vm} wide={Wide} />;
}

export default ChecklistApplyModal;
