import { AdaptiveLayout } from "@components";

import { useRoutineTaskHistoryViewModel } from "./hooks";
import { Compact, Wide } from "./views";

// Spec 182: Routines › History of a task (`/routines/tasks/:taskId/history`), the calendar, streak, record, completion
// rate and who did it. It is not a section: it opens from the routine detail, Today, Week and Overdue and keeps the
// Routines section highlighted. Web and tablet use the wide view, the phone the compact one.
function TaskHistory() {
  const vm = useRoutineTaskHistoryViewModel();

  return <AdaptiveLayout compact={Compact} vm={vm} wide={Wide} />;
}

export default TaskHistory;
