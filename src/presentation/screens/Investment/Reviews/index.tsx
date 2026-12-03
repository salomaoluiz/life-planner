import { AdaptiveLayout } from "@components";

import { useReviewsViewModel } from "./hooks";
import { Wide } from "./views";

function InvestmentReviews() {
  const vm = useReviewsViewModel();

  return <AdaptiveLayout vm={vm} wide={Wide} />;
}

export default InvestmentReviews;
