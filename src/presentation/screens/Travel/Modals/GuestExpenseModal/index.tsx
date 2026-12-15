import { AdaptiveLayout } from "@components";

import { useGuestExpenseViewModel } from "./hooks";
import { Wide } from "./views";

// Spec 159 FR 15 to 18: an expense paid by a guest (stays in the trip, never in Finances); two columns on a wide screen,
// a bottom sheet on a phone.
function GuestExpenseModal() {
  const vm = useGuestExpenseViewModel();

  return <AdaptiveLayout vm={vm} wide={Wide} />;
}

export default GuestExpenseModal;
