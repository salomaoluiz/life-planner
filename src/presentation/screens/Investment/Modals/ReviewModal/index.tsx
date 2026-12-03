import { AdaptiveLayout } from "@components";

import { useReviewModalViewModel } from "./hooks";
import { Wide } from "./views";

function ReviewModal() {
  const vm = useReviewModalViewModel();

  return <AdaptiveLayout vm={vm} wide={Wide} />;
}

export default ReviewModal;
