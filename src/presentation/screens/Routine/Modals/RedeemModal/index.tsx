import { AdaptiveLayout } from "@components";

import { useRedeemViewModel } from "./hooks";
import { Wide } from "./views";

// Spec 189 FR 14: "Redeem reward": two columns on web and tablet, a sheet on the phone.
function RedeemModal() {
  const vm = useRedeemViewModel();

  return <AdaptiveLayout vm={vm} wide={Wide} />;
}

export default RedeemModal;
