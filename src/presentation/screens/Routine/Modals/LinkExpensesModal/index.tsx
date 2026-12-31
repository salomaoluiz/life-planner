import { AdaptiveLayout } from "@components";

import { useLinkExpensesViewModel } from "./hooks";
import { Compact, Wide } from "./views";

// Spec 187 FR 3-5: "Link expenses" of a routine (`routines_link_expenses`, param `routineId`). A two column dialog on web and tablet
// (candidates and the aside with the task and the total), a bottom sheet on the phone.
function LinkExpensesModal() {
  const vm = useLinkExpensesViewModel();

  return <AdaptiveLayout compact={Compact} vm={vm} wide={Wide} />;
}

export default LinkExpensesModal;
