import { AdaptiveLayout } from "@components";

import { useTripFormViewModel } from "./hooks";
import { Wide } from "./views";

// Spec 143 FR 1-18, section 8: create or edit a trip (two columns on web and tablet, one on the phone).
function TripFormModal() {
  const vm = useTripFormViewModel();

  return <AdaptiveLayout vm={vm} wide={Wide} />;
}

export default TripFormModal;
