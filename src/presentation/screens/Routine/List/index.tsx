import { AdaptiveLayout } from "@components";

import { useRoutinesListViewModel } from "./hooks";
import { Wide } from "./views";

// Spec 173 FR 20-24: Routines › Routines (the owner chips, the cards, the archived list).
function Routines() {
  const vm = useRoutinesListViewModel();

  return <AdaptiveLayout vm={vm} wide={Wide} />;
}

export default Routines;
