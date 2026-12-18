import { AdaptiveLayout } from "@components";

import { useIntegrationsViewModel } from "./hooks";
import { Wide } from "./views";

// Spec 165 F5: Configurações › Integrações (scoped API tokens: list, create, revoke).
function Integrations() {
  const vm = useIntegrationsViewModel();

  return <AdaptiveLayout vm={vm} wide={Wide} />;
}

export default Integrations;
