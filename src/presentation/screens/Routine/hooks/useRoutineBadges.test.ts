import { renderHook } from "@testing-library/react-native";

import useRoutineBadges from "./useRoutineBadges";
import useRoutineDay from "./useRoutineDay";

jest.mock("./useRoutineDay");

it("SHOULD follow summary.incomingRequests AND pass enabled through", () => {
  jest
    .mocked(useRoutineDay)
    .mockReturnValue({ data: { summary: { incomingRequests: 3 } } } as never);

  const { result } = renderHook(() => useRoutineBadges({ enabled: true }));

  expect(result.current.today).toBe(3);
  expect(useRoutineDay).toHaveBeenCalledWith({ enabled: true });
});

it("SHOULD be 0 without a day", () => {
  jest.mocked(useRoutineDay).mockReturnValue({ data: undefined } as never);

  expect(
    renderHook(() => useRoutineBadges({ enabled: false })).result.current.today,
  ).toBe(0);
});
