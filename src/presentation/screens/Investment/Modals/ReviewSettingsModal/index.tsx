import { AdaptiveLayout } from "@components";

import { useReviewSettingsModalViewModel } from "./hooks";
import { Wide } from "./views";

function ReviewSettingsModal() {
  const vm = useReviewSettingsModalViewModel();

  return <AdaptiveLayout vm={vm} wide={Wide} />;
}

export default ReviewSettingsModal;
