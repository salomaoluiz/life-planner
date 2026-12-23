import { AdaptiveLayout } from "@components";

import { useTaskFormViewModel } from "./hooks";
import { Wide } from "./views";

// Spec 173 FR 27: create or edit a task (two columns on web and tablet, one on the phone).
function TaskFormModal() {
  const vm = useTaskFormViewModel();

  return <AdaptiveLayout vm={vm} wide={Wide} />;
}

export default TaskFormModal;
