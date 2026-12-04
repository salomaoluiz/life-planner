import { AdaptiveLayout } from "@components";

import { useTripDetailViewModel } from "./hooks";
import { Wide } from "./views";

// Spec 143 FR 23: the trip header with its status, the suggestion banner, the countdown and the travelers.
function TravelDetail() {
  const vm = useTripDetailViewModel();

  return <AdaptiveLayout vm={vm} wide={Wide} />;
}

export default TravelDetail;
