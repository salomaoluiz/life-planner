import { AdaptiveLayout } from "@components";

import { useGoalViewModel } from "./hooks";
import { Wide } from "./views";

// Spec 189 FR 18: "Family goal": two columns on web and tablet, a sheet on the phone.
function GoalModal() {
  const vm = useGoalViewModel();

  return <AdaptiveLayout vm={vm} wide={Wide} />;
}

export default GoalModal;
