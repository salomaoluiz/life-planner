import { AdaptiveLayout } from "@components";

import { usePackingViewModel } from "./hooks";
import { Wide } from "./views";

// Spec 156 FR 23: the packing list of a trip, grouped by category (a second level of My trips).
function TravelPacking() {
  const vm = usePackingViewModel();

  return <AdaptiveLayout vm={vm} wide={Wide} />;
}

export default TravelPacking;
