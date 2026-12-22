import { AdaptiveLayout } from "@components";

import { useGoalDetailViewModel } from "./hooks";
import { Wide } from "./views";

function FinancialGoalDetail() {
  const vm = useGoalDetailViewModel();

  return <AdaptiveLayout vm={vm} wide={Wide} />;
}

export default FinancialGoalDetail;
