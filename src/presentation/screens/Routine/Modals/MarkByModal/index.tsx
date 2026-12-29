import { AdaptiveLayout } from "@components";

import { useMarkByViewModel } from "./hooks";
import { Wide } from "./views";

// Spec 174 FR 16: "Mark by…": a small dialog on web and tablet, a bottom sheet on the phone.
function MarkByModal() {
  const vm = useMarkByViewModel();

  return <AdaptiveLayout vm={vm} wide={Wide} />;
}

export default MarkByModal;
