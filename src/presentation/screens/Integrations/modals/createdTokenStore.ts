import { CreatedApiTokenEntity } from "@domain/entities/apiToken/ApiTokenEntity";

// Spec 165 F5: the raw token travels from the create modal to the result modal in memory only, never in the URL,
// storage, logs or a query cache. The result modal clears it on close/unmount.
let pendingCreatedToken: CreatedApiTokenEntity | undefined;

function clearPendingCreatedToken() {
  pendingCreatedToken = undefined;
}

function getPendingCreatedToken() {
  return pendingCreatedToken;
}

function setPendingCreatedToken(value: CreatedApiTokenEntity) {
  pendingCreatedToken = value;
}

export {
  clearPendingCreatedToken,
  getPendingCreatedToken,
  setPendingCreatedToken,
};
