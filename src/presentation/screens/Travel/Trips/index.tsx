import { AdaptiveLayout } from "@components";

import { useTripsViewModel } from "./hooks";
import { Wide } from "./views";

// Spec 143 FR 19-22: Trips › My trips (In progress, Upcoming and the Past timeline).
function TravelTrips() {
  const vm = useTripsViewModel();

  return <AdaptiveLayout vm={vm} wide={Wide} />;
}

export default TravelTrips;
