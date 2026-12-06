import { AdaptiveLayout } from "@components";

import { useCompareViewModel } from "./hooks";
import { Wide } from "./views";

// Spec 148: 2 to 4 trips side by side (a second section of the Trips module).
function TravelCompare() {
  const vm = useCompareViewModel();

  return <AdaptiveLayout vm={vm} wide={Wide} />;
}

export default TravelCompare;
