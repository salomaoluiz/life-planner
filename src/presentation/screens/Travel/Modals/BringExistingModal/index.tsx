import { AdaptiveLayout } from "@components";

import { useBringExistingViewModel } from "./hooks";
import { Wide } from "./views";

// Spec 144 rules 11 to 13: bring transactions that have no trip into this one (the groups come whole).
function BringExistingModal() {
  const vm = useBringExistingViewModel();

  return <AdaptiveLayout vm={vm} wide={Wide} />;
}

export default BringExistingModal;
