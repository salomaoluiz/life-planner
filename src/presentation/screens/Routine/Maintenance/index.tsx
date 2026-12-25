import { AdaptiveLayout } from "@components";

import { useMaintenanceViewModel } from "./hooks";
import { Compact, Wide } from "./views";

// Spec 185 FR 20-23: Routines › Maintenance (`/routines/maintenance`), the tasks flagged as maintenance in Overdue, Next 30
// days and Later with the last and next time of each and a one-tap "Mark done". Web and tablet use the wide view, the phone
// the compact one.
function Maintenance() {
  const vm = useMaintenanceViewModel();

  return <AdaptiveLayout compact={Compact} vm={vm} wide={Wide} />;
}

export default Maintenance;
