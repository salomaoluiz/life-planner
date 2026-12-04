import { AdaptiveLayout } from "@components";

import { useConfirmAmountViewModel } from "./hooks";
import { Wide } from "./views";

function ConfirmAmountModal() {
  const vm = useConfirmAmountViewModel();

  return <AdaptiveLayout vm={vm} wide={Wide} />;
}

export { ConfirmAmountModal };
export default ConfirmAmountModal;
