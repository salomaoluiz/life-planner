import { AdaptiveLayout } from "@components";
import { RoutineTask } from "@domain/entities/routine/RoutineEntities";

import { ExpensesTabVM, useExpensesViewModel } from "./hooks";
import { Compact, Wide } from "./views";

export interface ExpensesTabProps {
  // `YYYY-MM` of the deep link (the finance chip); read once.
  initialMonth?: string;
  // Opens the "Link expenses" modal (the detail owns it: the phone pins the same action at the bottom of the screen).
  onLink: () => void;
  routineId: string;
  tasks: Pick<RoutineTask, "archivedAt" | "id" | "name">[];
  // The viewer can link, unlink and change the task (not read only, routine not archived).
  writable: boolean;
}

// Spec 187 FR 14-19: the "Expenses" tab of the routine detail: the tiles, the linked expenses of a month with their menu and the
// bars. Mounted only while the tab is open, so the Tasks tab makes no extra request.
function ExpensesTab(props: ExpensesTabProps) {
  const base = useExpensesViewModel({
    active: true,
    initialMonth: props.initialMonth,
    routineId: props.routineId,
    tasks: props.tasks,
    writable: props.writable,
  });
  const vm: ExpensesTabVM = {
    ...base,
    onLink: props.onLink,
    tasks: props.tasks,
  };

  return <AdaptiveLayout compact={Compact} vm={vm} wide={Wide} />;
}

export default ExpensesTab;
