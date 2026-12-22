import { AdaptiveLayout } from "@components";

import { useGoalFormViewModel } from "./hooks";
import { Compact, Wide } from "./views";

function GoalFormModal() {
  const vm = useGoalFormViewModel();

  return <AdaptiveLayout compact={Compact} vm={vm} wide={Wide} />;
}

export default GoalFormModal;
