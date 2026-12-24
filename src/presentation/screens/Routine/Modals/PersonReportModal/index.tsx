import { AdaptiveLayout } from "@components";

import { usePersonReportViewModel } from "./hooks";
import { Wide } from "./views";

// Spec 183 FR 21-23: the occurrences of one person of the report, a two column dialog on web and tablet and a bottom sheet on
// the phone (the one view adapts to the density, as the notices modal).
function PersonReportModal() {
  const vm = usePersonReportViewModel();

  return <AdaptiveLayout vm={vm} wide={Wide} />;
}

export default PersonReportModal;
