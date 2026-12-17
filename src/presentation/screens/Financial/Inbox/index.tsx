import { AdaptiveLayout } from "@components";

import { useInboxViewModel } from "./hooks";
import { Compact, Wide } from "./views";

// Spec 165 FR 34: the "To record" (Para lançar) inbox screen of Finance.
function FinancialInbox() {
  const vm = useInboxViewModel();

  return <AdaptiveLayout compact={Compact} vm={vm} wide={Wide} />;
}

export default FinancialInbox;
