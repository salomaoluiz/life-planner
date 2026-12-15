import { AdaptiveLayout } from "@components";

import { useSplitViewModel } from "./hooks";
import { Wide } from "./views";

// Spec 159 FR 23: the split of a trip, a second level of My trips (balances and the expenses to split).
function TravelSplit() {
  const vm = useSplitViewModel();

  return <AdaptiveLayout vm={vm} wide={Wide} />;
}

export default TravelSplit;
