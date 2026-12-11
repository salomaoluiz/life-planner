import { AdaptiveLayout } from "@components";

import { usePackingSaveTemplateViewModel } from "./hooks";
import { Wide } from "./views";

// Spec 156 FR 18 and section 8: "Save as template" (a small dialog on the web, a bottom sheet on the phone).
function PackingSaveTemplateModal() {
  const vm = usePackingSaveTemplateViewModel();

  return <AdaptiveLayout vm={vm} wide={Wide} />;
}

export default PackingSaveTemplateModal;
