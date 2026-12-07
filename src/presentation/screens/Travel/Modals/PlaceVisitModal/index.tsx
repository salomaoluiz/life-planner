import { AdaptiveLayout } from "@components";

import { usePlaceVisitViewModel } from "./hooks";
import { Wide } from "./views";

// Spec 149 FR 13 ("Marcar Fui"): small on the web, a bottom sheet on the phone.
function PlaceVisitModal() {
  const vm = usePlaceVisitViewModel();

  return <AdaptiveLayout vm={vm} wide={Wide} />;
}

export default PlaceVisitModal;
