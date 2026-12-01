import { AdaptiveLayout } from "@components";

import { useDataSourcesViewModel } from "./hooks";
import { Wide } from "./views";

function InvestmentDataSources() {
  const vm = useDataSourcesViewModel();

  return <AdaptiveLayout vm={vm} wide={Wide} />;
}

export default InvestmentDataSources;
