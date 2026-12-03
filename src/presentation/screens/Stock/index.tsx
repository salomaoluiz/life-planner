import { AdaptiveLayout } from "@components";

import { useStockViewModel } from "./hooks";
import { Compact, Wide } from "./views";

function Stock() {
  const vm = useStockViewModel();

  return <AdaptiveLayout compact={Compact} vm={vm} wide={Wide} />;
}

export default Stock;
