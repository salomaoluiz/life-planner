import { ApiBusinessError, GenericError } from "@domain/entities/errors";
import { SseMessage } from "@infrastructure/sse/parse";

// Spec 138 FR 9: why the wizard turned read-only.
export type LostLock =
  | { kind: "OTHER_USER"; name: string }
  | { kind: "SAME_USER_OTHER_DEVICE" };

// `409 PURCHASE_CLOSING { by: { id, name } }`: another member holds the lock (the wrapped error of the datasource).
export function lockConflictOf(
  error: unknown,
): undefined | { id: string; name: string } {
  const cause = error instanceof GenericError ? error.context.error : error;

  if (
    !(cause instanceof ApiBusinessError) ||
    cause.body?.code !== "PURCHASE_CLOSING"
  ) {
    return undefined;
  }

  const by = cause.body.by as undefined | { id?: string; name?: string };

  return { id: by?.id ?? "", name: by?.name ?? "" };
}

// FR 7/9: a `purchase.closing` event of this purchase from another user, or from the same user on another device,
// means this device lost the lock. Events of this device (same user and device) and of other purchases are ignored.
export function lostLockFromEvent(
  message: SseMessage,
  input: { deviceId: string; purchaseId: string; userId?: string },
): LostLock | undefined {
  if (message.event !== "purchase.closing") {
    return undefined;
  }

  let data: {
    payload?: { by?: { id?: string; name?: string }; deviceId?: null | string };
    purchaseId?: string;
  };

  try {
    data = JSON.parse(message.data);
  } catch {
    return undefined;
  }

  if (data.purchaseId !== input.purchaseId || !data.payload?.by?.id) {
    return undefined;
  }

  const { by, deviceId } = data.payload;

  if (by.id !== input.userId) {
    return { kind: "OTHER_USER", name: by.name ?? "" };
  }

  return deviceId && deviceId !== input.deviceId
    ? { kind: "SAME_USER_OTHER_DEVICE" }
    : undefined;
}

export function lostLockOf(
  conflict: { id: string; name: string },
  userId?: string,
) {
  return userId && conflict.id === userId
    ? ({ kind: "SAME_USER_OTHER_DEVICE" } as const)
    : ({ kind: "OTHER_USER", name: conflict.name } as const);
}
