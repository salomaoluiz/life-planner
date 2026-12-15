import { AdaptiveLayout } from "@components";

import { useSettlementViewModel } from "./hooks";
import { Wide } from "./views";

// Spec 160 FR 22: records or edits a payment between two groups; two columns on a wide screen, a bottom sheet on a
// phone.
function SettlementModal() {
  const vm = useSettlementViewModel();

  return <AdaptiveLayout vm={vm} wide={Wide} />;
}

export default SettlementModal;
