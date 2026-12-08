import { AdaptiveLayout } from "@components";

import { useItineraryViewModel } from "./hooks";
import { Wide } from "./views";

// Spec 150 FR 9 to 21: the day-by-day itinerary of a trip (a second level of My trips).
function TravelItinerary() {
  const vm = useItineraryViewModel();

  return <AdaptiveLayout vm={vm} wide={Wide} />;
}

export default TravelItinerary;
