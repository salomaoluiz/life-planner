import { AdaptiveLayout } from "@components";

import { useBookingViewModel } from "./hooks";
import { Wide } from "./views";

// Spec 151 FR 22 ("Web · Reserva com pagamentos"): the booking on the left, its payments on the right.
function BookingModal() {
  const vm = useBookingViewModel();

  return <AdaptiveLayout vm={vm} wide={Wide} />;
}

export default BookingModal;
