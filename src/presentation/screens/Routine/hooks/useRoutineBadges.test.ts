import { renderHook } from "@testing-library/react-native";

import useRoutineBadges from "./useRoutineBadges";
import useRoutineDay from "./useRoutineDay";

jest.mock("./useRoutineDay");

it("SHOULD follow summary.incomingRequests, summary.myOverdue AND summary.maintenanceOverdue (spec 185) AND pass enabled through", () => {
  jest.mocked(useRoutineDay).mockReturnValue({
    data: {
      summary: {
        incomingRequests: 3,
        maintenanceOverdue: 5,
        myOverdue: 4,
        pointsRequestsToAnswer: 2,
      },
    },
  } as never);

  const { result } = renderHook(() => useRoutineBadges({ enabled: true }));

  expect(result.current.today).toBe(3);
  expect(result.current.overdue).toBe(4);
  expect(result.current.maintenance).toBe(5);
  expect(result.current.points).toBe(2);
  expect(useRoutineDay).toHaveBeenCalledWith({ enabled: true });
});

it("SHOULD be 0 without a day", () => {
  jest.mocked(useRoutineDay).mockReturnValue({ data: undefined } as never);

  const { result } = renderHook(() => useRoutineBadges({ enabled: false }));

  expect(result.current).toEqual({
    maintenance: 0,
    overdue: 0,
    points: 0,
    today: 0,
  });
});
