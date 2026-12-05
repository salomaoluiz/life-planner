import { AdaptiveLayout } from "@components";

import { useTripBudgetViewModel } from "./hooks";
import { Wide } from "./views";

// Spec 146 section 8: build, edit or remove the budget of a trip (two columns on web and tablet, a sheet on the phone).
function TripBudgetModal() {
  const vm = useTripBudgetViewModel();

  return <AdaptiveLayout vm={vm} wide={Wide} />;
}

export default TripBudgetModal;
