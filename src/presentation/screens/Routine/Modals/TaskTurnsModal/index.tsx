import { AdaptiveLayout } from "@components";

import { useTaskTurnsViewModel } from "./hooks";
import { Wide } from "./views";

// Spec 177 FR 23: the "Next 14 days" list of a task, a dialog on web and tablet, a sheet on the phone.
function TaskTurnsModal() {
  const vm = useTaskTurnsViewModel();

  return <AdaptiveLayout vm={vm} wide={Wide} />;
}

export default TaskTurnsModal;
