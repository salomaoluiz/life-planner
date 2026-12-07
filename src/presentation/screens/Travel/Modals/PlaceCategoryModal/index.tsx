import { AdaptiveLayout } from "@components";

import { usePlaceCategoryViewModel } from "./hooks";
import { Wide } from "./views";

// Spec 149 FR 12: the category editor (name, color, icon): a small dialog on the web, a bottom sheet on the phone.
function PlaceCategoryModal() {
  const vm = usePlaceCategoryViewModel();

  return <AdaptiveLayout vm={vm} wide={Wide} />;
}

export default PlaceCategoryModal;
