import { AdaptiveLayout } from "@components";

import { usePackingItemViewModel } from "./hooks";
import { Wide } from "./views";

// Spec 156 FR 24: create or edit a packing item (two columns on the web and tablet, a bottom sheet on the phone).
function PackingItemModal() {
  const vm = usePackingItemViewModel();

  return <AdaptiveLayout vm={vm} wide={Wide} />;
}

export default PackingItemModal;
