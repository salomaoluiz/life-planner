import { AdaptiveLayout } from "@components";

import { useMatrixGroupModalViewModel } from "./hooks";
import { Wide } from "./views";

function MatrixGroupModal() {
  const vm = useMatrixGroupModalViewModel();

  return <AdaptiveLayout vm={vm} wide={Wide} />;
}

export default MatrixGroupModal;
