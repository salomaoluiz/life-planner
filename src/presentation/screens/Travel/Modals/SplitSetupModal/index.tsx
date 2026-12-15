import { AdaptiveLayout } from "@components";

import { useSplitSetupViewModel } from "./hooks";
import { Wide } from "./views";

// Spec 159 section 8: turns the split on, chooses the default rule and groups the guests; two columns on a wide screen,
// a bottom sheet on a phone.
function SplitSetupModal() {
  const vm = useSplitSetupViewModel();

  return <AdaptiveLayout vm={vm} wide={Wide} />;
}

export default SplitSetupModal;
