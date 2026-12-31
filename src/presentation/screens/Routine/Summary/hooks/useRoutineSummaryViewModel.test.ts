import { act, renderHook } from "@testing-library/react-native";
import { router } from "expo-router";

import { modalNavigation } from "@tests/modalNavigation";

import { useUser } from "@application/providers/user";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import { refetchStaleFetcherData } from "@infrastructure/fetcher";
import { asyncStorage } from "@infrastructure/storage";
import useOwners from "@presentation/hooks/useOwners";
import useRoutineReport from "@screens/Routine/hooks/useRoutineReport";

import { ME, reportFixture } from "../mocks/summary.fixtures";
import useRoutineSummaryViewModel, {
  validStart,
} from "./useRoutineSummaryViewModel";

let mockFocused = true;
let mockParams: Record<string, string> = {};

jest.mock("@application/providers/user");
jest.mock("@infrastructure/fetcher", () => ({
  refetchStaleFetcherData: jest.fn(),
}));
jest.mock("@infrastructure/storage", () => ({
  ...jest.requireActual("@infrastructure/storage"),
  asyncStorage: { getString: jest.fn(() => null), setString: jest.fn() },
}));
jest.mock("@presentation/hooks/useOwners");
jest.mock("@screens/Routine/hooks/useRoutineReport");
jest.mock("expo-router", () => ({
  router: { push: jest.fn() },
  useLocalSearchParams: () => mockParams,
}));
jest.mock("@react-navigation/native", () => ({
  ...jest.requireActual("@react-navigation/native"),
  useIsFocused: () => mockFocused,
}));
jest.mock("@screens/Routine/models/dates", () => ({
  ...jest.requireActual("@screens/Routine/models/dates"),
  localToday: () => "2026-12-24",
}));
jest.mock("@presentation/i18n", () => ({
  useLocaleTag: () => "en-US",
  useTranslation: () => ({
    t: (key: string, params?: Record<string, unknown>) =>
      params ? `${key} ${JSON.stringify(params)}` : key,
  }),
}));

const refetch = jest.fn();

function lastCall() {
  return jest.mocked(useRoutineReport).mock.calls.at(-1)?.[0];
}

function owner(id: string, type: OwnerType, archived = false) {
  return { archived, id, name: id, type };
}

function setup(
  options: {
    data?: ReturnType<typeof reportFixture>;
    error?: unknown;
    owners?: ReturnType<typeof owner>[];
    ownersData?: undefined;
    user?: unknown;
  } = {},
) {
  jest.mocked(useUser).mockReturnValue({
    data: "user" in options ? options.user : { profile: { id: ME } },
  } as never);
  jest.mocked(useOwners).mockReturnValue({
    data:
      "ownersData" in options
        ? options.ownersData
        : (options.owners ?? [
            owner(ME, OwnerType.USER),
            owner("f-1", OwnerType.FAMILY),
          ]),
  } as never);
  jest.mocked(useRoutineReport).mockReturnValue({
    data: "data" in options ? options.data : reportFixture(),
    error: options.error,
    isFetching: false,
    refetch,
  } as never);

  return renderHook(() => useRoutineSummaryViewModel());
}

beforeEach(() => {
  jest.clearAllMocks();
  mockFocused = true;
  mockParams = {};
});

it("SHOULD open on the current week of All", () => {
  setup();

  expect(lastCall()).toEqual({
    ownerId: undefined,
    period: "WEEK",
    start: undefined,
  });
});

it("SHOULD show the owner chips only with more than one readable owner, the archived ones left out", () => {
  expect(setup().result.current.chips.map((chip) => chip.value)).toEqual([
    "ALL",
    "f-1",
    "PERSONAL",
  ]);
  expect(
    setup({ owners: [owner(ME, OwnerType.USER)] }).result.current.chips,
  ).toEqual([]);
  expect(
    setup({
      owners: [owner(ME, OwnerType.USER), owner("f-1", OwnerType.FAMILY, true)],
    }).result.current.chips,
  ).toEqual([]);
});

it("SHOULD seed the kind, the owner AND the start of the deep link", () => {
  mockParams = { kind: "MONTH", owner: "f-1", start: "2026-11-01" };

  setup();

  expect(lastCall()).toEqual({
    ownerId: "f-1",
    period: "MONTH",
    start: "2026-11-01",
  });
});

it("SHOULD fall back to the current period WHEN the start is not a period start OR is older than 12 months", () => {
  expect(validStart("MONTH", "2026-11-05", "2026-12-24")).toBeUndefined();
  expect(validStart("WEEK", "2026-12-22", "2026-12-24")).toBeUndefined();
  expect(validStart("MONTH", "2025-11-01", "2026-12-24")).toBeUndefined();
  expect(validStart("MONTH", "2027-01-01", "2026-12-24")).toBeUndefined();
  expect(validStart("WEEK", "2026-12-21", "2026-12-24")).toBe("2026-12-21");
  expect(validStart("WEEK", "garbage", "2026-12-24")).toBeUndefined();
});

it("SHOULD step the period with the arrows AND stop at the ends", () => {
  const { result } = setup();

  act(() => result.current.onPrev());

  expect(lastCall()?.start).toBe("2026-11-01");
});

it("SHOULD step forward from a past month", () => {
  const { result } = setup({
    data: reportFixture({
      period: {
        ...reportFixture().period,
        current: false,
        start: "2026-11-01",
      },
    }),
  });

  act(() => result.current.onNext());

  expect(lastCall()?.start).toBe("2026-12-01");
});

it("SHOULD not step past the end of the range", () => {
  const { result } = setup();

  act(() => result.current.onNext());

  expect(lastCall()?.start).toBeUndefined();
});

it("SHOULD switch the kind keeping the reference day AND remember it", () => {
  const { result } = setup({
    data: reportFixture({
      period: {
        countUntil: "2026-12-20",
        current: false,
        end: "2026-12-20",
        kind: "WEEK",
        range: { first: "2025-12-22", last: "2026-12-21" },
        start: "2026-12-14",
      },
    }),
  });

  act(() => result.current.onKind("MONTH"));

  expect(lastCall()).toMatchObject({ period: "MONTH", start: "2026-12-01" });
  expect(asyncStorage.setString).toHaveBeenCalledWith(
    "routines.summary.kind.user-me",
    "MONTH",
  );
});

it("SHOULD pick an owner AND reset the period", () => {
  const { result } = setup();

  act(() => result.current.onOwner("PERSONAL"));

  expect(lastCall()).toMatchObject({ ownerId: "PERSONAL", start: undefined });
});

it("SHOULD open the person modal with the card key, the period AND the owner", () => {
  const { result } = setup();

  act(() => result.current.onPerson(result.current.model!.people[1]));

  expect(modalNavigation.openModal).toHaveBeenCalledWith(
    "routines_person_report",
    {
      ownerId: "ALL",
      period: "MONTH",
      start: "2026-12-01",
      userKey: "user-marina",
    },
  );
});

it("SHOULD push the routine, the task history AND the routines list", () => {
  const { result } = setup();

  result.current.onRoutine("r-1");
  result.current.onTask("t-1");
  result.current.onCreate();

  expect(router.push).toHaveBeenCalledWith("/routines/detail/r-1");
  expect(router.push).toHaveBeenCalledWith("/routines/tasks/t-1/history");
  expect(router.push).toHaveBeenCalledWith("/routines");
});

it("SHOULD flag the error only without data AND retry through the query", async () => {
  const failed = setup({ data: undefined, error: new Error("x") });

  expect(failed.result.current.errorKey).toBe("routines.summary.error");

  await failed.result.current.onRetry();

  expect(refetch).toHaveBeenCalled();
  expect(
    setup({ error: new Error("x") }).result.current.errorKey,
  ).toBeUndefined();
});

it("SHOULD sort the family chips by name AND leave the personal chip out WHEN there is no personal owner", () => {
  const { result } = setup({
    owners: [owner("f-b", OwnerType.FAMILY), owner("f-a", OwnerType.FAMILY)],
  });

  expect(result.current.chips.map((chip) => chip.value)).toEqual([
    "ALL",
    "f-a",
    "f-b",
  ]);
});

it("SHOULD work without a user profile AND without owners", () => {
  const { result } = setup({ ownersData: undefined, user: undefined });

  expect(result.current.chips).toEqual([]);
  expect(result.current.ownerValue).toBe("ALL");
  expect(asyncStorage.getString).not.toHaveBeenCalled();
});

it("SHOULD refetch the stale data only while the screen is focused", () => {
  mockFocused = false;
  setup();

  expect(refetchStaleFetcherData).not.toHaveBeenCalled();

  mockFocused = true;
  setup();

  expect(refetchStaleFetcherData).toHaveBeenCalledTimes(1);
});

it("SHOULD keep the period on the same kind AND clear the start for a new kind WHEN there is no data yet", () => {
  const { result } = setup();

  act(() => result.current.onKind("MONTH"));

  expect(lastCall()).toMatchObject({ period: "MONTH" });

  const loading = setup({ data: undefined });

  act(() => loading.result.current.onKind("MONTH"));

  expect(lastCall()).toMatchObject({ period: "MONTH", start: undefined });
});

it("SHOULD ignore the arrows AND a person press WHEN there is no data", () => {
  const { result } = setup({ data: undefined });

  act(() => result.current.onPrev());
  act(() => result.current.onNext());
  act(() => result.current.onPerson({ userKey: "user-marina" } as never));

  expect(lastCall()?.start).toBeUndefined();
  expect(modalNavigation.openModal).not.toHaveBeenCalled();
});
