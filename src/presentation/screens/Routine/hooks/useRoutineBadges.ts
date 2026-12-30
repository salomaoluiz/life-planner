import useRoutineDay from "./useRoutineDay";

// Specs 177 and 179: the number on the "Today" item of the Routines rail and drawer: the viewer's own overdue
// (danger pill) and the incoming requests (accent pill), both from the day read (the same cache entry as the Today
// screen). Nothing is fetched while another module is on screen.
function useRoutineBadges(options: { enabled: boolean }): {
  overdue: number;
  today: number;
} {
  const day = useRoutineDay({ enabled: options.enabled }).data;

  return {
    overdue: day?.summary.myOverdue ?? 0,
    today: day?.summary.incomingRequests ?? 0,
  };
}

export default useRoutineBadges;
