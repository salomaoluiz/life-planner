import { AdaptiveLayout } from "@components";

import { useBookingLinkViewModel } from "./hooks";
import { Wide } from "./views";

// Spec 151 FR 16: "Link existing": the trip groups without booking first, then the other transactions.
function BookingLinkModal() {
  const vm = useBookingLinkViewModel();

  return <AdaptiveLayout vm={vm} wide={Wide} />;
}

export default BookingLinkModal;
