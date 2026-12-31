import { useState } from "react";

import { asyncStorage } from "@infrastructure/storage";
import { ALL_OWNERS } from "@screens/Financial/models/ownerOptions";

export interface MaintenanceUiState {
  ownerId: string;
  roomId: string;
}

const ALL_ROOMS = "ALL";
const DEFAULT_UI: MaintenanceUiState = {
  ownerId: ALL_OWNERS,
  roomId: ALL_ROOMS,
};

export function maintenanceUiStorageKey(userId: string): string {
  return `routines.maintenance.ui.${userId}`;
}

// Spec 185 trap 16: the owner and room filters are remembered per user on the device (never in the route params); a corrupt
// value is ignored.
export function readMaintenanceUiState(userId: string): MaintenanceUiState {
  try {
    const parsed = JSON.parse(
      asyncStorage.getString(maintenanceUiStorageKey(userId)) ?? "",
    ) as Partial<MaintenanceUiState>;

    return {
      ownerId:
        typeof parsed.ownerId === "string" && parsed.ownerId !== ""
          ? parsed.ownerId
          : ALL_OWNERS,
      roomId:
        typeof parsed.roomId === "string" && parsed.roomId !== ""
          ? parsed.roomId
          : ALL_ROOMS,
    };
  } catch {
    return DEFAULT_UI;
  }
}

function useMaintenanceUiState(userId: string) {
  const [state, setState] = useState<MaintenanceUiState>(() =>
    userId ? readMaintenanceUiState(userId) : DEFAULT_UI,
  );

  function update(next: MaintenanceUiState) {
    setState(next);

    if (userId) {
      asyncStorage.setString(
        maintenanceUiStorageKey(userId),
        JSON.stringify(next),
      );
    }
  }

  return {
    ownerId: state.ownerId,
    roomId: state.roomId,
    // A new owner starts on every room (its rooms are another list).
    setOwnerId: (ownerId: string) => update({ ownerId, roomId: ALL_ROOMS }),
    setRoomId: (roomId: string) => update({ ...state, roomId }),
  };
}

export default useMaintenanceUiState;
