import { AdaptiveLayout } from "@components";

import { useBookingsViewModel } from "./hooks";
import { Wide } from "./views";

// Spec 151 FR 21: the bookings of a trip (a second level of My trips).
function TravelBookings() {
  const vm = useBookingsViewModel();

  return <AdaptiveLayout vm={vm} wide={Wide} />;
}

export default TravelBookings;
