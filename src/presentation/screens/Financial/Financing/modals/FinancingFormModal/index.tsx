import { AdaptiveLayout } from "@components";

import { useFinancingFormViewModel } from "./hooks";
import { Wide } from "./views";

function FinancingFormModal() {
  const vm = useFinancingFormViewModel();

  return <AdaptiveLayout vm={vm} wide={Wide} />;
}

export default FinancingFormModal;
