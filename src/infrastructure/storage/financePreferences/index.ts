import { getString } from "../gets";
import { setString } from "../sets";
import StorageKeys from "../types";

type Listener = () => void;

const listeners = new Set<Listener>();

// Spec 166 FR 19: the switch "Include To record" (default on, kept per device). The API layer reads it to send
// `includeInbox=false`; screens subscribe to follow it.
function getIncludeInbox(): boolean {
  return getString(StorageKeys.string.FINANCE_INCLUDE_INBOX) !== "false";
}
function setIncludeInbox(value: boolean) {
  setString(StorageKeys.string.FINANCE_INCLUDE_INBOX, String(value));
  listeners.forEach((listener) => listener());
}
function subscribeIncludeInbox(listener: Listener): () => void {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
}

export { getIncludeInbox, setIncludeInbox, subscribeIncludeInbox };
