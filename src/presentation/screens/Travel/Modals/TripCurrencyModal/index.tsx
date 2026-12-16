import { AdaptiveLayout } from "@components";

import { useTripCurrencyViewModel } from "./hooks";
import { Wide } from "./views";

// Spec 162 section 8: buy currency, exchange back (two columns on web and tablet, a sheet on the phone), the plan, the
// wallets and the cash count (compact).
function TripCurrencyModal() {
  const vm = useTripCurrencyViewModel();

  return <AdaptiveLayout vm={vm} wide={Wide} />;
}

export default TripCurrencyModal;
