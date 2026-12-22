import { AdaptiveLayout } from "@components";

import { useFinancingDetailViewModel } from "./hooks";
import { Wide } from "./views";

function FinancialFinancingDetail() {
  const vm = useFinancingDetailViewModel();

  return <AdaptiveLayout vm={vm} wide={Wide} />;
}

export default FinancialFinancingDetail;
