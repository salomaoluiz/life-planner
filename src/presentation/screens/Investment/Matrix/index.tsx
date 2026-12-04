import { AdaptiveLayout } from "@components";

import { useMatrixViewModel } from "./hooks";
import { Wide } from "./views";

function InvestmentMatrix() {
  const vm = useMatrixViewModel();

  return <AdaptiveLayout vm={vm} wide={Wide} />;
}

export default InvestmentMatrix;
