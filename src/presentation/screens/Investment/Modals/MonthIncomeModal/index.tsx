import { AdaptiveLayout } from "@components";

import { useMonthIncomeModalViewModel } from "./hooks";
import { Compact, Wide } from "./views";

function MonthIncomeModal() {
  const vm = useMonthIncomeModalViewModel();

  return <AdaptiveLayout compact={Compact} vm={vm} wide={Wide} />;
}

export default MonthIncomeModal;
