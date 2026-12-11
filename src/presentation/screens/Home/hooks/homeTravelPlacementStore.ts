import { HomePlacement } from "@domain/entities/travel/TripHomeEntities";

// Spec 154 FR 23: the last placement the server sent, kept for the session (not persisted) so a reload of the Home
// puts the skeleton where the section was and never moves it.
let lastPlacement: HomePlacement | null = null;

function getLastTravelPlacement(): HomePlacement | null {
  return lastPlacement;
}

function resetTravelPlacement() {
  lastPlacement = null;
}

function setLastTravelPlacement(value: HomePlacement | null) {
  lastPlacement = value;
}

export { getLastTravelPlacement, resetTravelPlacement, setLastTravelPlacement };
