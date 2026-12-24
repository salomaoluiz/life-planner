import { act, renderHook } from "@testing-library/react-native";
import { router, useLocalSearchParams } from "expo-router";

import { modalNavigation } from "@tests/modalNavigation";

import { OwnerType } from "@domain/entities/user/OwnerEntity";
import { getCachedFetcherData, useMutation } from "@infrastructure/fetcher";
import invalidateRoutines from "@screens/Routine/hooks/invalidateRoutines";
import useRoutineNotices from "@screens/Routine/hooks/useRoutineNotices";

import useNoticesViewModel from "./useNoticesViewModel";

jest.mock("expo-router", () => ({
  router: { push: jest.fn() },
  useLocalSearchParams: jest.fn(),
}));
jest.mock("@infrastructure/fetcher");
jest.mock("@screens/Routine/hooks/invalidateRoutines");
jest.mock("@screens/Routine/hooks/useRoutineNotices");
jest.mock("@presentation/i18n", () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));
jest.mock("@application/useCases", () => ({
  useCases: {
    setRoutineNoticesMuteUseCase: { execute: jest.fn(), uniqueName: "mute" },
  },
}));

const mutate = jest.fn();
const notices = {
  muted: false,
  quiet: { end: "07:00", start: "22:00" },
  routine: {
    id: "r-1",
    name: "Casa",
    ownerName: "Silva",
    ownerType: OwnerType.FAMILY,
  },
  timeZone: "America/Sao_Paulo",
  types: [{ enabled: true, type: "ROUTINE_REMINDER" }],
  upcoming: [
    {
      dueDate: "2026-12-30",
      skipped: null,
      takenBy: null,
      taskId: "t-1",
      taskName: "Regar",
      time: "19:00",
      whose: "ANY_MEMBER",
    },
  ],
};

function setup(
  query: Record<string, unknown> = {},
  mutation: Record<string, unknown> = {},
) {
  jest.mocked(useLocalSearchParams).mockReturnValue({ routineId: "r-1" });
  jest.mocked(useRoutineNotices).mockReturnValue({
    data: notices,
    error: null,
    isFetching: false,
    refetch: jest.fn(),
    ...query,
  } as never);
  jest
    .mocked(getCachedFetcherData)
    .mockReturnValue([{ item: { color: "#112233", icon: "home" } }]);
  jest.mocked(useMutation).mockReturnValue({
    error: null,
    mutate,
    status: "idle",
    ...mutation,
  } as never);

  return renderHook(() => useNoticesViewModel());
}

beforeEach(() => jest.clearAllMocks());

it("SHOULD list the upcoming rows AND take the tile from the cached detail", () => {
  const { result } = setup();

  expect(result.current.rows).toHaveLength(1);
  expect(result.current.muted).toBe(false);
  expect(result.current.empty).toBe(false);
  expect(result.current.tileColor).toBe("#112233");
  expect(result.current.tileIcon).toBe("home");
});

it("SHOULD be empty WHEN there is no timed reminder", () => {
  const { result } = setup({ data: { ...notices, upcoming: [] } });

  expect(result.current.empty).toBe(true);
});

it("SHOULD hide the rows AND flag muted WHEN the routine is muted", () => {
  const { result } = setup({ data: { ...notices, muted: true } });

  expect(result.current.muted).toBe(true);
  expect(result.current.rows).toEqual([]);
  expect(result.current.empty).toBe(false);
});

it("SHOULD flip the switch at once, save it AND refresh WHEN saved", () => {
  const { rerender, result } = setup();

  act(() => result.current.onMute(true));

  expect(result.current.muted).toBe(true);
  expect(mutate).toHaveBeenCalledWith(true);

  jest
    .mocked(useMutation)
    .mockReturnValue({ error: null, mutate, status: "success" } as never);
  rerender({});

  expect(invalidateRoutines).toHaveBeenCalled();
});

it("SHOULD roll the switch back AND flag the failure WHEN the save fails", () => {
  const { rerender, result } = setup();

  act(() => result.current.onMute(true));
  jest.mocked(useMutation).mockReturnValue({
    error: new Error("x"),
    mutate,
    status: "error",
  } as never);
  rerender({});

  expect(result.current.muted).toBe(false);
  expect(result.current.saveFailed).toBe(true);
});

it("SHOULD report loading AND the read error", () => {
  expect(
    setup({ data: undefined, isFetching: true }).result.current.isLoading,
  ).toBe(true);
  expect(
    setup({ data: undefined, error: new Error("x") }).result.current.errorKey,
  ).toBe("routines.notices.error");
});

it("SHOULD close the modal AND push the settings inside a timeout", () => {
  jest.useFakeTimers();
  const { result } = setup();

  act(() => result.current.onSettings());

  expect(modalNavigation.closeModal).toHaveBeenCalled();
  expect(router.push).not.toHaveBeenCalled();

  jest.runAllTimers();

  expect(router.push).toHaveBeenCalledWith("/notification-settings");
  jest.useRealTimers();
});
