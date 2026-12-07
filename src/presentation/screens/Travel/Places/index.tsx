import { AdaptiveLayout } from "@components";

import { usePlacesViewModel } from "./hooks";
import { Wide } from "./views";

// Spec 149 FR 15: the places of a trip, grouped by destination (a second level of My trips).
function TravelPlaces() {
  const vm = usePlacesViewModel();

  return <AdaptiveLayout vm={vm} wide={Wide} />;
}

export default TravelPlaces;
