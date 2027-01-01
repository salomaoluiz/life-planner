import { BusinessError } from "@domain/entities/errors/common";

// Fix 18 FR 9: the API refused an action (422) with a rule the app has no copy for; the form shows a neutral text
// instead of the error boundary. `code` and the API message are for the report only.
class ActionRefused extends BusinessError {
  apiCode: null | string;
  apiMessage: string;

  constructor(apiMessage: string, apiCode?: null | string) {
    super();
    this.name = "ActionRefused";
    this.apiMessage = apiMessage;
    this.apiCode = apiCode ?? null;
    this.message = apiMessage;
  }
}

export default ActionRefused;
