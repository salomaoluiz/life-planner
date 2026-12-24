import { AdaptiveLayout } from "@components";

import { useNoticesViewModel } from "./hooks";
import { Wide } from "./views";

// Spec 180 FR 18: "Routine notices" (the bell of the routine detail): a two column dialog on web and tablet, a bottom
// sheet on the phone.
function NoticesModal() {
  const vm = useNoticesViewModel();

  return <AdaptiveLayout vm={vm} wide={Wide} />;
}

export default NoticesModal;
