import { AdaptiveLayout } from "@components";

import { useShareExpenseViewModel } from "./hooks";
import { Wide } from "./views";

// Spec 159 FR 7 to 9: shares one expense of the trip (or marks it as ours); two columns on a wide screen, a bottom sheet
// on a phone.
function ShareExpenseModal() {
  const vm = useShareExpenseViewModel();

  return <AdaptiveLayout vm={vm} wide={Wide} />;
}

export default ShareExpenseModal;
