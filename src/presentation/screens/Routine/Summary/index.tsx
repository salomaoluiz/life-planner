import { AdaptiveLayout } from "@components";

import { useRoutineSummaryViewModel } from "./hooks";
import { Compact, Wide } from "./views";

// Spec 183: Routines › Summary (`/routines/summary`), the per-person summary and the weekly / monthly report: overview and
// chart, one card per person, "No fixed owner", the routines and the highlights. Web and tablet use the wide view, the phone
// the compact one.
function RoutineSummary() {
  const vm = useRoutineSummaryViewModel();

  return <AdaptiveLayout compact={Compact} vm={vm} wide={Wide} />;
}

export default RoutineSummary;
