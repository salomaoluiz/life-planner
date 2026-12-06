import { router, useLocalSearchParams } from "expo-router";

import { act, renderHook } from "@tests";
import { modalNavigation } from "@tests/modalNavigation";

import { useQuery } from "@infrastructure/fetcher";
import UseQueryFixture from "@infrastructure/fetcher/mocks/useQuery.fixture";

import { reportFixture, tripFixture } from "../../mocks/fixtures";
import useTripReportViewModel from "./useTripReportViewModel";

jest.mock("expo-router", () => ({
  router: { replace: jest.fn() },
  useLocalSearchParams: jest.fn(),
}));
jest.mock("@infrastructure/fetcher");
jest.mock("@screens/Travel/models/tripDates", () => ({
  ...jest.requireActual("@screens/Travel/models/tripDates"),
  localToday: () => "2027-04-14",
}));
jest.mock("@presentation/i18n", () => ({
  useTranslationLocale: () => ({ getLocale: () => ({ languageTag: "en-US" }) }),
}));
jest.mock("@application/useCases", () => ({
  useCases: {
    getTripReportUseCase: { execute: jest.fn() },
    getTripUseCase: { execute: jest.fn() },
  },
}));

const report = new UseQueryFixture<ReturnType<typeof reportFixture>>();
const trip = new UseQueryFixture<ReturnType<typeof tripFixture>>();

function setup(readOnly = false) {
  report.reset().withData(reportFixture());
  trip.reset().withData(tripFixture({ readOnly }));
  jest
    .mocked(useQuery)
    .mockImplementation((({ cacheKey }: { cacheKey: string[] }) =>
      cacheKey[1] === "report" ? report.build() : trip.build()) as never);

  return renderHook(() => useTripReportViewModel());
}

beforeEach(() => {
  jest.clearAllMocks();
  jest.mocked(useLocalSearchParams).mockReturnValue({ id: "trip-1" });
});

describe("useTripReportViewModel (spec 148)", () => {
  it("SHOULD read the report AND the trip, with the bars, the roots AND the names", () => {
    const { result } = setup();

    expect(result.current.report?.summary.total).toBe(2843000);
    expect(result.current.bars[0]).toMatchObject({ phase: "BEFORE" });
    expect(result.current.bars).toHaveLength(17);
    expect(result.current.categories[0]).toMatchObject({ name: "Transport" });
    expect(result.current.categoryNames.get("air")).toBe("Flights");
    expect(result.current.userNames.get("u-2")).toBe("Bruno");
    expect(result.current.hasRows).toBe(true);
    expect(result.current.canCreateBudget).toBe(true);
    expect(result.current.dateLine).not.toBe("");
  });

  it("SHOULD fetch with the trip id AND hide Create budget on a read only trip", async () => {
    const { result } = setup(true);
    const { useCases } = jest.requireMock("@application/useCases");

    await jest.mocked(useQuery).mock.calls[0][0].fetch();

    expect(useCases.getTripReportUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({ id: "trip-1" }),
    );
    expect(result.current.canCreateBudget).toBe(false);
  });

  it("SHOULD open the dated expenses of a day AND the phase of Before, ignoring a future day", () => {
    const { result } = setup();
    const future = result.current.bars.find((bar) => bar.isFuture);

    act(() => result.current.onDayPress("2027-04-12"));

    expect(router.replace).toHaveBeenLastCalledWith({
      params: { date: "2027-04-12", id: "trip-1" },
      pathname: "/travel/trip/[id]",
    });

    act(() => result.current.onDayPress("before"));

    expect(router.replace).toHaveBeenLastCalledWith({
      params: { id: "trip-1", phase: "BEFORE" },
      pathname: "/travel/trip/[id]",
    });

    jest.mocked(router.replace).mockClear();
    act(() => result.current.onDayPress(future?.key ?? "x"));
    act(() => result.current.onPhasePress("AFTER"));

    expect(router.replace).toHaveBeenCalledTimes(1);
    expect(router.replace).toHaveBeenCalledWith({
      params: { id: "trip-1", phase: "AFTER" },
      pathname: "/travel/trip/[id]",
    });
  });

  it("SHOULD toggle a category AND the see-all lists", () => {
    const { result } = setup();

    act(() => result.current.onCategoryToggle("transport"));

    expect(result.current.openCategory).toBe("transport");

    act(() => result.current.onCategoryToggle("transport"));

    expect(result.current.openCategory).toBeNull();

    act(() => result.current.onToggleAllLines());
    act(() => result.current.onToggleAllCategories());

    expect(result.current.showAllLines).toBe(true);
    expect(result.current.showAllCategories).toBe(true);
  });

  it("SHOULD go back to the trip AND open the budget form of its owner", () => {
    const { result } = setup();

    act(() => result.current.onBack());
    act(() => result.current.onCreateBudget());

    expect(router.replace).toHaveBeenCalledWith({
      params: { id: "trip-1" },
      pathname: "/travel/trip/[id]",
    });
    expect(modalNavigation.openModal).toHaveBeenCalledWith("travel_budget", {
      id: "trip-1",
      ownerId: "f-1",
    });
  });

  it("SHOULD report an error only WHILE there is no data", () => {
    report.reset().withError();
    trip.reset();
    jest.mocked(useQuery).mockImplementation((() => report.build()) as never);

    const { result } = renderHook(() => useTripReportViewModel());

    expect(result.current.errorKey).toBe("travel.report.error");
  });
});
