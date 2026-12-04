import { AdaptiveLayout } from "@components";

import { useMatrixHistoryViewModel } from "./hooks";
import { Wide } from "./views";

function MatrixHistory() {
  const vm = useMatrixHistoryViewModel();

  return <AdaptiveLayout vm={vm} wide={Wide} />;
}

export default MatrixHistory;
