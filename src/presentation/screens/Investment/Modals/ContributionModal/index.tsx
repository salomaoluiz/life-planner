import { AdaptiveLayout } from "@components";

import { useContributionModalViewModel } from "./hooks";
import { Wide } from "./views";

function ContributionModal() {
  const vm = useContributionModalViewModel();

  return <AdaptiveLayout vm={vm} wide={Wide} />;
}

export default ContributionModal;
