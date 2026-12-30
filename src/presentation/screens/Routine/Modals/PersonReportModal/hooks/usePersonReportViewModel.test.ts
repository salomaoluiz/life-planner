import { act, renderHook } from "@testing-library/react-native";
import { router } from "expo-router";

import { modalNavigation } from "@tests/modalNavigation";

import { useUser } from "@application/providers/user";
import useRoutinePersonReport from "@screens/Routine/hooks/useRoutinePersonReport";
import {
  ME,
  personReportFixture,
} from "@screens/Routine/Summary/mocks/summary.fixtures";

import usePersonReportViewModel from "./usePersonReportViewModel";

jest.mock("@application/providers/user");
jest.mock("@screens/Routine/hooks/useRoutinePersonReport");
let mockParams: Record<string, string> = {};

jest.mock("expo-router", () => ({
  router: { push: jest.fn() },
  useLocalSearchParams: () => mockParams,
}));
jest.mock("@presentation/i18n", () => ({
  useLocaleTag: () => "en-US",
  useTranslation: () => ({
    t: (key: string, params?: Record<string, unknown>) =>
      params ? `${key} ${JSON.stringify(params)}` : key,
  }),
}));

const refetch = jest.fn();

function setup(
  error?: unknown,
  data: unknown = personReportFixture(),
  user: unknown = { profile: { id: ME } },
) {
  jest.mocked(useUser).mockReturnValue({ data: user } as never);
  jest.mocked(useRoutinePersonReport).mockReturnValue({
    data,
    error,
    isFetching: false,
    refetch,
  } as never);

  return renderHook(() => usePersonReportViewModel());
}

beforeEach(() => {
  jest.clearAllMocks();
  jest.useFakeTimers();
  mockParams = {
    ownerId: "f-1",
    period: "MONTH",
    start: "2026-12-01",
    userKey: "user-marina",
  };
});

afterEach(() => jest.useRealTimers());

it("SHOULD read the person with the route params AND the default filter", () => {
  setup();

  expect(useRoutinePersonReport).toHaveBeenCalledWith({
    enabled: true,
    filter: "ALL",
    ownerId: "f-1",
    period: "MONTH",
    start: "2026-12-01",
    userKey: "user-marina",
  });
});

it("SHOULD request the filtered key while the chips keep their counts", () => {
  const { result } = setup();

  act(() => result.current.onFilter("MISSED"));

  expect(
    jest.mocked(useRoutinePersonReport).mock.calls.at(-1)?.[0],
  ).toMatchObject({ filter: "MISSED" });
  expect(result.current.model?.chips[0].count).toBe(4);
});

it("SHOULD close the modal AND push the history of the month inside a timeout (spec 183 trap 2)", () => {
  const { result } = setup();

  act(() => result.current.onItem("task-bath", "2026-11-18"));

  expect(modalNavigation.closeModal).toHaveBeenCalled();
  expect(router.push).not.toHaveBeenCalled();

  act(() => {
    jest.advanceTimersByTime(0);
  });

  expect(router.push).toHaveBeenCalledWith(
    "/routines/tasks/task-bath/history?month=2026-11",
  );
});

it("SHOULD flag the error only without data AND retry", async () => {
  const failed = setup(new Error("x"), null);

  expect(failed.result.current.errorKey).toBe("routines.personReport.error");

  await failed.result.current.onRetry();

  expect(refetch).toHaveBeenCalled();
});

it("SHOULD read the week of All WHEN the params are absent, empty or All, AND stay disabled without a key", () => {
  mockParams = { ownerId: "ALL", start: "" };

  setup(undefined, personReportFixture(), undefined);

  expect(useRoutinePersonReport).toHaveBeenLastCalledWith({
    enabled: false,
    filter: "ALL",
    ownerId: undefined,
    period: "WEEK",
    start: undefined,
    userKey: "",
  });

  mockParams = {};
  setup();

  expect(
    jest.mocked(useRoutinePersonReport).mock.calls.at(-1)?.[0],
  ).toMatchObject({ ownerId: undefined, period: "WEEK", start: undefined });
});

it("SHOULD flag no loading WHEN fetching without data is false AND the refreshing WHEN data is there", () => {
  jest.mocked(useUser).mockReturnValue({ data: undefined } as never);
  jest.mocked(useRoutinePersonReport).mockReturnValue({
    data: personReportFixture(),
    error: undefined,
    isFetching: true,
    refetch,
  } as never);

  const { result } = renderHook(() => usePersonReportViewModel());

  expect(result.current.refreshing).toBe(true);
  expect(result.current.isLoading).toBe(false);
});
