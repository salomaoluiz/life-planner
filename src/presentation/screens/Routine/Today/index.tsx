import { AdaptiveLayout } from "@components";

import { useTodayViewModel } from "./hooks";
import { Compact, Wide } from "./views";

// Spec 174 FR 8-31: Routines › Today, the landing of the module (the day of the family and of the user, marks, skips,
// undo and marking ahead). Web and tablet use the wide view (list and side column); the phone uses the compact one.
function Today() {
  const vm = useTodayViewModel();

  return <AdaptiveLayout compact={Compact} vm={vm} wide={Wide} />;
}

export default Today;
