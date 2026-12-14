import { AdaptiveLayout } from "@components";

import { usePackingTemplatesViewModel } from "./hooks";
import { Wide } from "./views";

// Spec 156 FR 25: the owner's packing templates and the editor (a screen, not a modal).
function TravelPackingTemplates() {
  const vm = usePackingTemplatesViewModel();

  return <AdaptiveLayout vm={vm} wide={Wide} />;
}

export default TravelPackingTemplates;
