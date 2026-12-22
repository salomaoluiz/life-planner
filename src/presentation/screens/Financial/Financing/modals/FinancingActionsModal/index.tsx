import { AdaptiveLayout } from "@components";

import { useFinancingActionsViewModel } from "./hooks";
import { Wide } from "./views";

function FinancingActionsModal() {
  const vm = useFinancingActionsViewModel();

  return <AdaptiveLayout vm={vm} wide={Wide} />;
}

export default FinancingActionsModal;
