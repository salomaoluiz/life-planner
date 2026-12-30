import useRoutineDay from "./useRoutineDay";

// Spec 177 FR 20: the number on the "Today" item of the Routines rail and drawer: the incoming requests of the day read
// (the same cache entry as the Today screen). Nothing is fetched while another module is on screen.
function useRoutineBadges(options: { enabled: boolean }): { today: number } {
  const day = useRoutineDay({ enabled: options.enabled }).data;

  return { today: day?.summary.incomingRequests ?? 0 };
}

export default useRoutineBadges;
