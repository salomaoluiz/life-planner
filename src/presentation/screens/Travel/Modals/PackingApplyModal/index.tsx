import { AdaptiveLayout } from "@components";

import { usePackingApplyViewModel } from "./hooks";
import { Wide } from "./views";

// Spec 156 section 8: pick the preset and own templates, pick whose bag, see what will be created, apply.
function PackingApplyModal() {
  const vm = usePackingApplyViewModel();

  return <AdaptiveLayout vm={vm} wide={Wide} />;
}

export default PackingApplyModal;
