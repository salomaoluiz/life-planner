import { AdaptiveViewProps } from "@components";

import { StockVM } from "../hooks";
import StockScreen from "./StockScreen";

function Wide({ vm }: AdaptiveViewProps<StockVM>) {
  return <StockScreen vm={vm} wide />;
}

export default Wide;
