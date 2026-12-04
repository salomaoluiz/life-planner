import { AdaptiveViewProps } from "@components";

import { StockVM } from "../hooks";
import StockScreen from "./StockScreen";

function Compact({ vm }: AdaptiveViewProps<StockVM>) {
  return <StockScreen vm={vm} wide={false} />;
}

export default Compact;
