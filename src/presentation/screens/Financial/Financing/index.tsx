import { AdaptiveLayout } from "@components";

import { useFinancingListViewModel } from "./hooks";
import { Wide } from "./views";

function FinancialFinancing() {
  const vm = useFinancingListViewModel();

  return <AdaptiveLayout vm={vm} wide={Wide} />;
}

export default FinancialFinancing;
