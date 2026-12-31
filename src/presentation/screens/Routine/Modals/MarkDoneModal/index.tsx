import { AdaptiveLayout } from "@components";

import { useMarkDoneViewModel } from "./hooks";
import { Wide } from "./views";

// Spec 185 FR 11-13, 22: "Mark done" of a task (`routines_mark_done`, params `routineId`, `taskId`, `dueDate`): the day, the person,
// a note and the next time. A dialog on web and tablet, a bottom sheet on the phone.
function MarkDoneModal() {
  const vm = useMarkDoneViewModel();

  return <AdaptiveLayout vm={vm} wide={Wide} />;
}

export default MarkDoneModal;
