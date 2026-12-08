import { AdaptiveLayout } from "@components";

import { useBookingFormViewModel } from "./hooks";
import { Wide } from "./views";

// Spec 151 section 8 ("Web · Nova reserva", "Celular · Nova reserva"): two columns on the web, a bottom sheet on the phone.
function BookingFormModal() {
  const vm = useBookingFormViewModel();

  return <AdaptiveLayout vm={vm} wide={Wide} />;
}

export default BookingFormModal;
