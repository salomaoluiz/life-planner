import { AdaptiveLayout } from "@components";

import { useRoutineDetailViewModel } from "./hooks";
import { Wide } from "./views";

// Spec 173 FR 23: a routine with its tasks, archived tasks and menu.
function RoutineDetail() {
  const vm = useRoutineDetailViewModel();

  return <AdaptiveLayout vm={vm} wide={Wide} />;
}

export default RoutineDetail;
