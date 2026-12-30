import { AdaptiveLayout } from "@components";

import { useRoutineWeekViewModel } from "./hooks";
import { Compact, Wide } from "./views";

// Spec 178: Routines › Week (`/routines/week`), the person x day grid of the selected week (26 back, 26 ahead). Web and
// tablet use the wide view (the grid and a detail bar); the phone the compact one (the pills, the goals and the days).
function Week() {
  const vm = useRoutineWeekViewModel();

  return <AdaptiveLayout compact={Compact} vm={vm} wide={Wide} />;
}

export default Week;
