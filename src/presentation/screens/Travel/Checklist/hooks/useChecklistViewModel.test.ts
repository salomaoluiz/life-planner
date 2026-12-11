import { router, useLocalSearchParams } from "expo-router";

import { act, renderHook } from "@tests";
import { modalNavigation } from "@tests/modalNavigation";

import { useQuery } from "@infrastructure/fetcher";
import UseQueryFixture from "@infrastructure/fetcher/mocks/useQuery.fixture";

import { checklistFixture, tripFixture } from "../../mocks/fixtures";
import useChecklistViewModel from "./useChecklistViewModel";

jest.mock("expo-router", () => ({
  router: { replace: jest.fn(), setParams: jest.fn() },
  useLocalSearchParams: jest.fn(),
}));
jest.mock("@infrastructure/fetcher");
jest.mock("@screens/Stock/hooks/useCurrentUserId", () => ({
  __esModule: true,
  default: () => "u-1",
}));
jest.mock("@screens/Travel/hooks/invalidateTravel");
jest.mock("@application/useCases", () => ({
  useCases: {
    clearChecklistItemDoneUseCase: { execute: jest.fn() },
    getTripChecklistUseCase: { execute: jest.fn() },
    getTripUseCase: { execute: jest.fn() },
    setChecklistItemDoneUseCase: { execute: jest.fn() },
  },
}));

const trip = new UseQueryFixture<unknown>();
const checklist = new UseQueryFixture<unknown>();

function setup(params: Record<string, string> = {}) {
  jest
    .mocked(useLocalSearchParams)
    .mockReturnValue({ id: "trip-1", ...params });
  jest
    .mocked(useQuery)
    .mockImplementation(((props: { cacheKey: string[] }) =>
      props.cacheKey.includes("checklist")
        ? checklist.build()
        : trip.build()) as never);

  return renderHook(() => useChecklistViewModel());
}

beforeEach(() => {
  jest.clearAllMocks();
  trip.reset().withData(tripFixture());
  checklist.reset().withData(checklistFixture());
});

describe("useChecklistViewModel (spec 155 FR 18)", () => {
  it("SHOULD start on the pending tab, grouped in the fixed order, with the tiles AND the counts per tab", () => {
    const { result } = setup();

    expect(result.current.tab).toBe("pending");
    expect(result.current.groups.map((group) => group.group)).toEqual([
      "DOCUMENTS",
      "HEALTH",
      "MONEY",
    ]);
    expect(result.current.tiles).toEqual({
      done: 1,
      dueSoon: 1,
      late: 1,
      noDeadline: 1,
      total: 4,
    });
    expect(result.current.tabs.map((tab) => tab.count)).toEqual([3, 4, 1]);
    expect(result.current.canWrite).toBe(true);
  });
  it("SHOULD change the tab AND show the done items", () => {
    const { result } = setup();

    act(() => result.current.onTab("done"));

    expect(result.current.groups.map((group) => group.group)).toEqual([
      "CONNECTIVITY",
    ]);
  });
  it("SHOULD open the item form, the edit form, the apply AND the save-as-template modals", () => {
    const { result } = setup();

    act(() => result.current.onAdd());
    act(() => result.current.onEdit(checklistFixture().items[0]));
    act(() => result.current.onApply());
    act(() => result.current.onSaveAsTemplate());

    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "travel_checklist_item",
      { tripId: "trip-1" },
    );
    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "travel_checklist_item",
      { itemId: "ci-1", tripId: "trip-1" },
    );
    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "travel_checklist_apply",
      { tripId: "trip-1" },
    );
    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "travel_checklist_save_template",
      { tripId: "trip-1" },
    );
  });
  it("SHOULD go back to the trip", () => {
    const { result } = setup();

    act(() => result.current.onBack());

    expect(router.replace).toHaveBeenCalledWith({
      params: { id: "trip-1" },
      pathname: "/travel/trip/[id]",
    });
  });
  it("SHOULD open the template modal once WHEN the Home asked AND the checklist is empty", () => {
    checklist.reset().withData(checklistFixture({ items: [] }));

    const { rerender } = setup({ template: "open" }) as unknown as {
      rerender: () => void;
    };
    rerender();

    expect(
      jest
        .mocked(modalNavigation.openModal)
        .mock.calls.filter(([name]) => name === "travel_checklist_apply"),
    ).toHaveLength(1);
    expect(router.setParams).toHaveBeenCalledWith({ template: undefined });
  });
  it("SHOULD NOT open the template modal WHEN the checklist has items", () => {
    setup({ template: "open" });

    expect(modalNavigation.openModal).not.toHaveBeenCalled();
  });
  it("SHOULD say empty, loading, error AND read only", () => {
    checklist.reset().withData(checklistFixture({ items: [] }));
    expect(setup().result.current.isEmpty).toBe(true);

    checklist.reset().withIsFetching(true);
    expect(setup().result.current.isLoading).toBe(true);

    checklist.reset().withError();
    expect(setup().result.current.errorKey).toBe("travel.checklist.error");

    checklist.reset().withData(checklistFixture({ canWrite: false }));
    expect(setup().result.current.canWrite).toBe(false);
  });
});
