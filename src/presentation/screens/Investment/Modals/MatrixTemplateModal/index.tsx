import { AdaptiveLayout } from "@components";

import { useMatrixTemplateModalViewModel } from "./hooks";
import { Wide } from "./views";

function MatrixTemplateModal() {
  const vm = useMatrixTemplateModalViewModel();

  return <AdaptiveLayout vm={vm} wide={Wide} />;
}

export default MatrixTemplateModal;
