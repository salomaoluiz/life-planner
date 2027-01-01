import { AdaptiveLayout } from "@components";

import { usePointsLedgerViewModel } from "./hooks";
import { Compact, Wide } from "./views";

// Spec 189 FR 21: the statement screen (`/routines/points/ledger`). The phone keeps the compact view; web and tablet
// the wide one.
function PointsLedger() {
  const vm = usePointsLedgerViewModel();

  return <AdaptiveLayout compact={Compact} vm={vm} wide={Wide} />;
}

export default PointsLedger;
