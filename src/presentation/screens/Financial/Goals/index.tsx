import { AdaptiveLayout } from "@components";

import { useGoalsListViewModel } from "./hooks";
import { Wide } from "./views";

function FinancialGoals() {
  const vm = useGoalsListViewModel();

  return <AdaptiveLayout vm={vm} wide={Wide} />;
}

export default FinancialGoals;
