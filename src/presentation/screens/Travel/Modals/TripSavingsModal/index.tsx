import { AdaptiveLayout } from "@components";

import { useTripSavingsViewModel } from "./hooks";
import { Wide } from "./views";

// Spec 161 section 8: build, edit or remove the savings goal of a trip (two columns on web and tablet, a sheet on the phone).
function TripSavingsModal() {
  const vm = useTripSavingsViewModel();

  return <AdaptiveLayout vm={vm} wide={Wide} />;
}

export default TripSavingsModal;
