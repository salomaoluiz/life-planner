import { AdaptiveLayout } from "@components";

import { useSkipAllViewModel } from "./hooks";
import { Wide } from "./views";

// Spec 179 FR 14: "Skip all of this task": the open and missed dates of the last 7 days with one reason; two columns on
// web and tablet, a sheet on the phone.
function SkipAllModal() {
  const vm = useSkipAllViewModel();

  return <AdaptiveLayout vm={vm} wide={Wide} />;
}

export default SkipAllModal;
