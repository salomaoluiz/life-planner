import { AdaptiveLayout } from "@components";

import { useCreateTokenViewModel } from "./hooks";
import { Wide } from "./views";

// Spec 165 F5: the "Create token" modal (modal `api_token_create`).
function CreateTokenModal() {
  const vm = useCreateTokenViewModel();

  return <AdaptiveLayout vm={vm} wide={Wide} />;
}

export default CreateTokenModal;
