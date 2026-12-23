import { AdaptiveLayout } from "@components";

import { useMoveToFamilyViewModel } from "./hooks";
import { Wide } from "./views";

// Spec 173 FR 19: picks the family a personal routine moves to (a user with several families).
function MoveToFamilyModal() {
  const vm = useMoveToFamilyViewModel();

  return <AdaptiveLayout vm={vm} wide={Wide} />;
}

export default MoveToFamilyModal;
