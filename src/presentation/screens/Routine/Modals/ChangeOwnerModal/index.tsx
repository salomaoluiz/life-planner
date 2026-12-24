import { AdaptiveLayout } from "@components";

import { useChangeOwnerViewModel } from "./hooks";
import { Wide } from "./views";

// Spec 177 FR 22: "Change whose turn this is": two columns on web and tablet, a sheet on the phone.
function ChangeOwnerModal() {
  const vm = useChangeOwnerViewModel();

  return <AdaptiveLayout vm={vm} wide={Wide} />;
}

export default ChangeOwnerModal;
