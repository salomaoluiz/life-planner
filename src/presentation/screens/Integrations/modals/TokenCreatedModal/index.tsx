import { AdaptiveLayout } from "@components";

import { useTokenCreatedViewModel } from "./hooks";
import { Wide } from "./views";

// Spec 165 F5: the "Token created" result modal (modal `api_token_created`), shown once.
function TokenCreatedModal() {
  const vm = useTokenCreatedViewModel();

  return <AdaptiveLayout vm={vm} wide={Wide} />;
}

export default TokenCreatedModal;
