import { AdaptiveLayout } from "@components";

import { useBalanceViewModel } from "./hooks";
import { Compact, Wide } from "./views";

// Spec 176 FR 13: Routines › Split (`/routines/balance`), the weekly load of each family member with the balance
// status and up to three one-tap suggestions. Web and tablet use the wide view (two columns); the phone the compact one.
function Balance() {
  const vm = useBalanceViewModel();

  return <AdaptiveLayout compact={Compact} vm={vm} wide={Wide} />;
}

export default Balance;
