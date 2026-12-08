import { AdaptiveLayout } from "@components";

import { useItineraryItemViewModel } from "./hooks";
import { Wide } from "./views";

// Spec 150 section 8 ("Web · Novo item", "Celular · Novo item"): two columns on the web, a bottom sheet on the phone.
function ItineraryItemModal() {
  const vm = useItineraryItemViewModel();

  return <AdaptiveLayout vm={vm} wide={Wide} />;
}

export default ItineraryItemModal;
