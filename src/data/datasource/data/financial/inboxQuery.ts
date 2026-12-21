import { financePreferences } from "@infrastructure/storage";

// Spec 166 FR 19: with the switch off every read of a projected number is asked with `includeInbox=false`.
function withInboxFlag(url: string): string {
  if (financePreferences.getIncludeInbox()) {
    return url;
  }

  return `${url}${url.includes("?") ? "&" : "?"}includeInbox=false`;
}

export default withInboxFlag;
