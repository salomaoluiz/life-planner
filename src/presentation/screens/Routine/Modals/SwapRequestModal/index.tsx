import { AdaptiveLayout } from "@components";

import { useSwapRequestViewModel } from "./hooks";
import { Wide } from "./views";

// Spec 177 FR 21: ask someone to take an occurrence or propose a swap: two columns on web and tablet, a sheet on the phone.
function SwapRequestModal() {
  const vm = useSwapRequestViewModel();

  return <AdaptiveLayout vm={vm} wide={Wide} />;
}

export default SwapRequestModal;
