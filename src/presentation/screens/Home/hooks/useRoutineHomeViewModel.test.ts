import { router } from "expo-router";

import { act, renderHook } from "@tests";

import { useCases } from "@application/useCases";
import { useQuery } from "@infrastructure/fetcher";
import UseQueryFixture from "@infrastructure/fetcher/mocks/useQuery.fixture";
import useMinuteClock from "@screens/Routine/hooks/useMinuteClock";

import { routineHome } from "../models/mocks/routinesHome.fixture";
import { getRoutinesSeen, resetRoutinesSeen } from "./homeRoutinesSeenStore";
import useRoutineHomeViewModel from "./useRoutineHomeViewModel";

jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));
jest.mock("@infrastructure/fetcher");
jest.mock("@screens/Routine/hooks/useMinuteClock");
jest.mock("@screens/Routine/hooks/invalidateRoutines", () => ({
  __esModule: true,
  default: jest.fn(),
}));
jest.mock("@application/useCases", () => ({
  useCases: {
    deleteRoutineMarkUseCase: { execute: jest.fn() },
    getHomeRoutinesUseCase: { execute: jest.fn(), uniqueName: "home" },
    setRoutineMarkUseCase: { execute: jest.fn() },
  },
}));

const params = { enabled: true, ownerIds: ["u1"], ownersKey: "u1" };
const query = new UseQueryFixture<ReturnType<typeof routineHome>>();
const clock = { minutes: 12 * 60, today: "2026-12-24" };

beforeEach(() => {
  jest.clearAllMocks();
  resetRoutinesSeen();
  query.reset();
  jest.mocked(useQuery).mockImplementation((() => query.build()) as never);
  jest.mocked(useMinuteClock).mockReturnValue(clock);
});

describe("useRoutineHomeViewModel", () => {
  it("SHOULD request the card with the owner ids", async () => {
    renderHook(() => useRoutineHomeViewModel(params));

    const options = jest.mocked(useQuery).mock.calls[0][0];

    expect(options.cacheKey).toEqual(["routines", "home", "u1"]);
    expect(options.enabled).toBe(true);

    await options.fetch();

    expect(useCases.getHomeRoutinesUseCase.execute).toHaveBeenCalledWith({
      ownerIds: ["u1"],
    });
  });

  it("SHOULD be loading without data, remembering nothing", () => {
    const { result } = renderHook(() => useRoutineHomeViewModel(params));

    expect(result.current.isLoading).toBe(true);
    expect(result.current.data).toBeUndefined();
    expect(result.current.lastSeen).toBe(false);
  });

  it("SHOULD build the section AND remember it was seen", () => {
    query.withData(routineHome());
    const { result } = renderHook(() => useRoutineHomeViewModel(params));

    expect(result.current.data?.state).toBe("LIST");
    expect(result.current.isLoading).toBe(false);
    expect(getRoutinesSeen()).toBe(true);
  });

  it("SHOULD hide the section WHEN there is no routine AND forget it", () => {
    query.withData(routineHome({ hasRoutines: false }));
    const { result } = renderHook(() => useRoutineHomeViewModel(params));

    expect(result.current.data).toBeUndefined();
    expect(getRoutinesSeen()).toBe(false);
  });

  it("SHOULD report an error only without data", () => {
    query.withError();
    const { result } = renderHook(() => useRoutineHomeViewModel(params));

    expect(result.current.isError).toBe(true);
    expect(result.current.isLoading).toBe(false);
  });

  it("SHOULD push the exact routes", () => {
    query.withData(routineHome());
    const { result } = renderHook(() => useRoutineHomeViewModel(params));

    result.current.onRoutineOpen("task-1");
    result.current.onRoutinesSeeAll();
    result.current.onRoutineWeek();
    result.current.onRoutineOverdue();
    result.current.onRoutineRequests();

    expect(jest.mocked(router.push).mock.calls.map(([path]) => path)).toEqual([
      "/routines/today?date=2026-12-24&task=task-1",
      "/routines/today",
      "/routines/week",
      "/routines/overdue",
      "/routines/today",
    ]);
  });

  it("SHOULD refetch once WHEN the local date moves past the card's day", () => {
    query.withData(routineHome());
    jest.mocked(useMinuteClock).mockReturnValue({
      minutes: 5,
      today: "2026-12-25",
    });
    const { rerender } = renderHook(() => useRoutineHomeViewModel(params));

    rerender({});
    rerender({});

    expect(query.value.refetch).toHaveBeenCalledTimes(1);
  });

  it("SHOULD NOT refetch WHEN the date is the card's", () => {
    query.withData(routineHome());
    renderHook(() => useRoutineHomeViewModel(params));

    expect(query.value.refetch).not.toHaveBeenCalled();
  });

  it("SHOULD tick a row to a struck row on toggle", async () => {
    query.withData(routineHome());
    const { result } = renderHook(() => useRoutineHomeViewModel(params));

    await act(async () => {
      result.current.onRoutineToggle("a", "2026-12-24");
    });

    expect(useCases.setRoutineMarkUseCase.execute).toHaveBeenCalledWith({
      dueDate: "2026-12-24",
      input: { status: "DONE" },
      taskId: "a",
    });
    expect(result.current.toast?.message).toBe(
      'home.routines.doneToast {"task":"Task a"}',
    );
  });

  it("SHOULD refetch on retry AND on the pull to refresh", async () => {
    const { result } = renderHook(() => useRoutineHomeViewModel(params));

    act(() => result.current.onRetry());
    await act(async () => {
      await result.current.refetch();
    });

    expect(query.value.refetch).toHaveBeenCalledTimes(2);
  });

  it("SHOULD ignore a toggle of a row it does not know", async () => {
    query.withData(routineHome());
    const { result } = renderHook(() => useRoutineHomeViewModel(params));

    await act(async () => {
      result.current.onRoutineToggle("unknown", "2026-12-24");
    });

    expect(useCases.setRoutineMarkUseCase.execute).not.toHaveBeenCalled();
  });

  it("SHOULD open a task on the clock's day WHEN there is no card yet", () => {
    const { result } = renderHook(() => useRoutineHomeViewModel(params));

    result.current.onRoutineOpen("t1");

    expect(router.push).toHaveBeenCalledWith(
      "/routines/today?date=2026-12-24&task=t1",
    );
  });

  it("SHOULD dismiss the toast", async () => {
    query.withData(routineHome());
    const { result } = renderHook(() => useRoutineHomeViewModel(params));

    await act(async () => {
      result.current.onRoutineToggle("a", "2026-12-24");
    });
    act(() => result.current.dismissToast());

    expect(result.current.toast).toBeNull();
  });
});
