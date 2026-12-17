import { AdaptiveLayout } from "@components";

import { useTripClosingViewModel } from "./hooks";
import { Wide } from "./views";

// Spec 163: what is still open after a trip (estimates by invoice, bookings, settlements, wallet leftover, unpaid
// expenses) with a short summary and "Complete trip".
function TravelClosing() {
  const vm = useTripClosingViewModel();

  return <AdaptiveLayout vm={vm} wide={Wide} />;
}

export default TravelClosing;
