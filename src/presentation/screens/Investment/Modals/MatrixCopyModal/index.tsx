import { AdaptiveLayout } from "@components";

import { useMatrixCopyModalViewModel } from "./hooks";
import { Wide } from "./views";

function MatrixCopyModal() {
  const vm = useMatrixCopyModalViewModel();

  return <AdaptiveLayout vm={vm} wide={Wide} />;
}

export default MatrixCopyModal;
