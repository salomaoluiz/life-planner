import { AdaptiveLayout } from "@components";

import { useUpcomingInboxViewModel } from "./hooks";
import { Compact, Wide } from "./views";

// Spec 172 FR 11: the "Next 12 months" modal (route `inbox_upcoming`).
function UpcomingInboxModal() {
  const vm = useUpcomingInboxViewModel();

  return <AdaptiveLayout compact={Compact} vm={vm} wide={Wide} />;
}

export { UpcomingInboxModal };
export default UpcomingInboxModal;
