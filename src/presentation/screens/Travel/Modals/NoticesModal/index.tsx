import { AdaptiveLayout } from "@components";

import { useNoticesViewModel } from "./hooks";
import { Wide } from "./views";

// Spec 157 FR 21: "Trip notices": the personal mute and the next timed reminders of the trip.
function NoticesModal() {
  const vm = useNoticesViewModel();

  return <AdaptiveLayout vm={vm} wide={Wide} />;
}

export default NoticesModal;
