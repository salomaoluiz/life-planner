import { AdaptiveLayout } from "@components";

import { useTripReportViewModel } from "./hooks";
import { Wide } from "./views";

// Spec 148: the read-only report of a trip (summary, planned × actual, categories, days, phases, currencies, payers).
function TravelReport() {
  const vm = useTripReportViewModel();

  return <AdaptiveLayout vm={vm} wide={Wide} />;
}

export default TravelReport;
