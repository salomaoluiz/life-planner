import { AdaptiveLayout } from "@components";

import { useVisitedPlacesViewModel } from "./hooks";
import { Wide } from "./views";

// Spec 149 FR 19, 20: every place visited in every trip the user reads, by country and destination.
function TravelVisitedPlaces() {
  const vm = useVisitedPlacesViewModel();

  return <AdaptiveLayout vm={vm} wide={Wide} />;
}

export default TravelVisitedPlaces;
