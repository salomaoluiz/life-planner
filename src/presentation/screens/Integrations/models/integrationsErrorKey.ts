import { ApiTokenLimit, ApiTokenOwnerArchived } from "@domain/entities/errors";
import { TranslationKeys } from "@presentation/i18n/types";

// Spec 165 FR 19/22: the errors the Integrations screen and the create token modal show as copy.
function integrationsErrorKey(error: unknown): TranslationKeys {
  if (error instanceof ApiTokenLimit) {
    return "configurations.integrations.errors.tokenLimit";
  }

  if (error instanceof ApiTokenOwnerArchived) {
    return "configurations.integrations.errors.ownerArchived";
  }

  return "configurations.integrations.errors.generic";
}

export default integrationsErrorKey;
