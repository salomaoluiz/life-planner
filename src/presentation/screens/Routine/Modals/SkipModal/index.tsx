import { AdaptiveLayout } from "@components";

import { useSkipViewModel } from "./hooks";
import { Wide } from "./views";

// Spec 174 FR 15: "Skip this time": two columns on web and tablet, one stacked column in a bottom sheet on the phone.
function SkipModal() {
  const vm = useSkipViewModel();

  return <AdaptiveLayout vm={vm} wide={Wide} />;
}

export default SkipModal;
