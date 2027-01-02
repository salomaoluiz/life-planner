import { AdaptiveLayout } from "@components";

import { usePointsViewModel } from "./hooks";
import { Compact, Wide } from "./views";

// Spec 189 FR 20-22: Routines › Points (`/routines/points`), the balances of the family, its monthly goal, the reward
// requests, the rewards and the viewer's statement. Web and tablet use the wide view (two columns); the phone the compact one.
function Points() {
  const vm = usePointsViewModel();

  return <AdaptiveLayout compact={Compact} vm={vm} wide={Wide} />;
}

export default Points;
