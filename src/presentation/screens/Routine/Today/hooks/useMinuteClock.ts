import { useEffect, useState } from "react";

import {
  RoutineClock,
  routineClockIn,
} from "@domain/services/routine/routineOccurrence";

const MINUTE_MS = 60_000;

// Spec 174 FR 18: the user's clock, recomputed every minute so an occurrence turns overdue while the screen is open.
function useMinuteClock(timeZone?: string): RoutineClock {
  const [clock, setClock] = useState(() =>
    routineClockIn(timeZone, new Date()),
  );

  useEffect(() => {
    // Keeps the same object while nothing moved, so the screen does not render for nothing.
    function tick() {
      setClock((current) => {
        const next = routineClockIn(timeZone, new Date());

        return next.minutes === current.minutes && next.today === current.today
          ? current
          : next;
      });
    }

    tick();

    const timer = setInterval(tick, MINUTE_MS);

    return () => clearInterval(timer);
  }, [timeZone]);

  return clock;
}

export default useMinuteClock;
