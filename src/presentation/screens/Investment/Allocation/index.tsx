import { AdaptiveLayout } from "@components";

import { useAllocationViewModel } from "./hooks";
import { Wide } from "./views";

function InvestmentAllocation() {
  const vm = useAllocationViewModel();

  return <AdaptiveLayout vm={vm} wide={Wide} />;
}

export default InvestmentAllocation;
