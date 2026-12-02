import { useCallback, useEffect, useRef, useState } from "react";
import { AppState } from "react-native";

import { useCases } from "@application/useCases";
import { getDeviceId } from "@infrastructure/deviceId";
import { subscribeToEvents } from "@infrastructure/sse";

import {
  lockConflictOf,
  LostLock,
  lostLockFromEvent,
  lostLockOf,
} from "../models/ClosingLock";

// Spec 138 FR 2: the wizard renews the lock every minute while it is open and in the foreground.
export const CLOSING_HEARTBEAT_MS = 60_000;

// FR 1-5, 9: takes the closing lock when the wizard opens, renews it (heartbeat), releases it on leave and when the
// app goes to the background, takes it again on return, and reports when another member or another device of the
// same user took it (heartbeat 409 or the `purchase.closing` event of the list).
function useClosingLock(params: {
  // Runs (and is awaited) before the release on leave: the wizard flushes its draft there.
  beforeRelease?: () => Promise<void>;
  id?: string;
  listId?: string;
  userId?: string;
}) {
  const { beforeRelease, id, listId, userId } = params;
  const beforeReleaseRef = useRef(beforeRelease);

  beforeReleaseRef.current = beforeRelease;
  const [lost, setLost] = useState<LostLock | undefined>();
  const [ready, setReady] = useState(false);
  const lostRef = useRef<LostLock | undefined>();

  function markLost(next: LostLock | undefined) {
    lostRef.current = next;
    setLost(next);
  }

  const take = useCallback(
    async (takeOver = false): Promise<boolean> => {
      if (!id) {
        return false;
      }

      try {
        await useCases.closingLockUseCase.execute({ id, takeOver });
        markLost(undefined);
        setReady(true);

        return true;
      } catch (error) {
        const conflict = lockConflictOf(error);

        if (conflict) {
          markLost(lostLockOf(conflict, userId));
          setReady(true);
        }

        return false;
      }
    },
    [id, userId],
  );

  useEffect(() => {
    if (!id) {
      return undefined;
    }

    void take();

    const heartbeat = setInterval(() => {
      // A device that lost the lock stays read-only until the person chooses to take it back.
      if (!lostRef.current && AppState.currentState !== "background") {
        void take();
      }
    }, CLOSING_HEARTBEAT_MS);

    return () => {
      clearInterval(heartbeat);
      void (async () => {
        await beforeReleaseRef.current?.().catch(() => undefined);
        await useCases.closingLockUseCase
          .execute({ id, release: true })
          .catch(() => undefined);
      })();
    };
  }, [id, take]);

  // FR 5: the release is best effort (the 3-minute expiry covers a release that never arrives).
  useEffect(() => {
    if (!id) {
      return undefined;
    }

    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "background") {
        useCases.closingLockUseCase
          .execute({ id, release: true })
          .catch(() => undefined);
      } else if (state === "active" && !lostRef.current) {
        void take();
      }
    });

    return () => subscription.remove();
  }, [id, take]);

  useEffect(() => {
    if (!id || !listId) {
      return undefined;
    }

    return subscribeToEvents({
      onMessage: (message) => {
        const moved = lostLockFromEvent(message, {
          deviceId: getDeviceId(),
          purchaseId: id,
          userId,
        });

        if (moved) {
          markLost(moved);
        }
      },
      onResync: () => undefined,
      path: `/v1/stock/shopping-lists/${encodeURIComponent(listId)}/events`,
    });
  }, [id, listId, userId]);

  return { lost, markLost, ready, take };
}

export default useClosingLock;
