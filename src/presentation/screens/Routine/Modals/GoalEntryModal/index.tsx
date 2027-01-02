import { AdaptiveLayout } from "@components";

import { useGoalEntryViewModel } from "./hooks";
import { Compact, Wide } from "./views";

// Spec 191 FR 8-10, 17: the entries of a goal day (`routines_goal_entries`): a 960 px two-column dialog on web and tablet, a
// bottom sheet on the phone.
function GoalEntryModal() {
  const vm = useGoalEntryViewModel();

  return <AdaptiveLayout compact={Compact} vm={vm} wide={Wide} />;
}

export default GoalEntryModal;
