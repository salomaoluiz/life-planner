import { TripStatus } from "@domain/entities/travel/TripEntities";
import { asyncStorage } from "@infrastructure/storage";

function dismissSuggestion(tripId: string, suggested: TripStatus): void {
  asyncStorage.setString(key(tripId, suggested), "1");
}

function isSuggestionDismissed(tripId: string, suggested: TripStatus): boolean {
  return asyncStorage.getString(key(tripId, suggested)) === "1";
}

// FR 8: "Not now" hides a suggestion on this device until the suggested status changes (no server state).
function key(tripId: string, suggested: TripStatus): string {
  return `@travel_suggestion_dismissed:${tripId}:${suggested}`;
}

export { dismissSuggestion, isSuggestionDismissed };
