import { AdaptiveLayout } from "@components";

import { usePlaceFormViewModel } from "./hooks";
import { Wide } from "./views";

// Spec 149 section 8: create or edit a place (two columns on the web and tablet, a bottom sheet on the phone).
function PlaceFormModal() {
  const vm = usePlaceFormViewModel();

  return <AdaptiveLayout vm={vm} wide={Wide} />;
}

export default PlaceFormModal;
