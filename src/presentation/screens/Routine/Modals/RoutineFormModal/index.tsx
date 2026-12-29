import { AdaptiveLayout } from "@components";

import { useRoutineFormViewModel } from "./hooks";
import { Wide } from "./views";

// Spec 173 FR 26: create or edit a routine (two columns on web and tablet, one on the phone).
function RoutineFormModal() {
  const vm = useRoutineFormViewModel();

  return <AdaptiveLayout vm={vm} wide={Wide} />;
}

export default RoutineFormModal;
