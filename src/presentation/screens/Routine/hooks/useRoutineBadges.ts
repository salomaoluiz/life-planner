import useRoutineDay from "./useRoutineDay";

// Specs 177, 179 and 185: the number on the "Today" item of the Routines rail and drawer: the viewer's own overdue
// (danger pill) and the incoming requests (accent pill), and the one on "Maintenance" (distinct maintenance tasks with
// an overdue occurrence, danger pill, hidden at 0), all from the day read (the same cache entry as the Today screen).
// Spec 189: the requests to answer on "Points" (accent pill, hidden at 0), from the same read.
// Nothing is fetched while another module is on screen.
function useRoutineBadges(options: { enabled: boolean }): {
  maintenance: number;
  overdue: number;
  points: number;
  today: number;
} {
  const day = useRoutineDay({ enabled: options.enabled }).data;

  return {
    maintenance: day?.summary.maintenanceOverdue ?? 0,
    overdue: day?.summary.myOverdue ?? 0,
    // Spec 189 FR 22: absent (0) while no family has points on.
    points: day?.summary.pointsRequestsToAnswer ?? 0,
    today: day?.summary.incomingRequests ?? 0,
  };
}

export default useRoutineBadges;
