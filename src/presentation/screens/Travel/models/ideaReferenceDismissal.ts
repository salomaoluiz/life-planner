import { asyncStorage } from "@infrastructure/storage";

// Spec 164 FR 16: "Hide" on the "From the idea" card lasts on this device only (no server state).
function dismissIdeaReference(tripId: string): void {
  asyncStorage.setString(key(tripId), "1");
}

function isIdeaReferenceDismissed(tripId: string): boolean {
  return asyncStorage.getString(key(tripId)) === "1";
}

function key(tripId: string): string {
  return `@travel_idea_reference_dismissed:${tripId}`;
}

export { dismissIdeaReference, isIdeaReferenceDismissed };
