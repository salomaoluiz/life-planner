import { AdaptiveLayout } from "@components";

import { useRoutineOverdueViewModel } from "./hooks";
import { Compact, Wide } from "./views";

// Spec 179: Routines › Overdue (`/routines/overdue`), what was due and is not done or skipped, grouped by person, plus
// the missed of the last 7 days and the turn alerts. It is not a section: it opens from Today ("See all") and keeps
// Today highlighted. Web and tablet use the wide view, the phone the compact one.
function Overdue() {
  const vm = useRoutineOverdueViewModel();

  return <AdaptiveLayout compact={Compact} vm={vm} wide={Wide} />;
}

export default Overdue;
