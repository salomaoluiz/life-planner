import { AdaptiveLayout } from "@components";

import { useChecklistViewModel } from "./hooks";
import { Wide } from "./views";

// Spec 155 FR 18: the checklist of a trip, grouped by group (a second level of My trips).
function TravelChecklist() {
  const vm = useChecklistViewModel();

  return <AdaptiveLayout vm={vm} wide={Wide} />;
}

export default TravelChecklist;
