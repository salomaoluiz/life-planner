import { AdaptiveLayout } from "@components";

import { useTripPlanViewModel } from "./hooks";
import { Wide } from "./views";

// Spec 164 FR 14: turn an idea into a planning trip by choosing its dates (two columns on web and tablet, a sheet on the phone).
function TripPlanModal() {
  const vm = useTripPlanViewModel();

  return <AdaptiveLayout vm={vm} wide={Wide} />;
}

export default TripPlanModal;
