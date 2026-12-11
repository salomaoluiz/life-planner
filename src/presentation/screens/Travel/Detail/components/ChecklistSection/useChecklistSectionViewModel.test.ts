import { router } from "expo-router";

import { act, renderHook } from "@tests";
import { modalNavigation } from "@tests/modalNavigation";

import { ChecklistState } from "@domain/entities/travel/TripChecklistEntities";
import { useQuery } from "@infrastructure/fetcher";
import UseQueryFixture from "@infrastructure/fetcher/mocks/useQuery.fixture";

import { checklistFixture, tripFixture } from "../../../mocks/fixtures";
import useChecklistSectionViewModel from "./useChecklistSectionViewModel";

jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));
jest.mock("@infrastructure/fetcher");
jest.mock("@screens/Stock/hooks/useCurrentUserId", () => ({
  __esModule: true,
  default: () => "u-1",
}));
jest.mock("@application/useCases", () => ({
  useCases: {
    clearChecklistItemDoneUseCase: { execute: jest.fn() },
    getTripChecklistUseCase: { execute: jest.fn() },
    setChecklistItemDoneUseCase: { execute: jest.fn() },
  },
}));
jest.mock("@screens/Travel/hooks/invalidateTravel");

const checklist = new UseQueryFixture<unknown>();

function setup(canWrite = true) {
  jest.mocked(useQuery).mockImplementation((() => checklist.build()) as never);

  return renderHook(() =>
    useChecklistSectionViewModel(tripFixture(), canWrite),
  );
}

beforeEach(() => {
  jest.clearAllMocks();
  checklist.reset().withData(checklistFixture());
});

describe("useChecklistSectionViewModel (spec 155 FR 17)", () => {
  it("SHOULD list the rows with the counts AND the late total", () => {
    const { result } = setup();

    expect(result.current.rows).toHaveLength(4);
    expect(result.current.counts).toMatchObject({ done: 1, late: 1, total: 4 });
    expect(result.current.canWrite).toBe(true);
    expect(result.current.lookups?.travelers).toHaveLength(2);
  });
  it("SHOULD open the item form, the template modal AND the checklist screen", () => {
    const { result } = setup();

    act(() => result.current.onAdd());
    act(() => result.current.onApply());
    act(() => result.current.onSeeAll());

    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "travel_checklist_item",
      { tripId: "trip-1" },
    );
    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "travel_checklist_apply",
      { tripId: "trip-1" },
    );
    expect(router.push).toHaveBeenCalledWith({
      params: { id: "trip-1" },
      pathname: "/travel/trip/[id]/checklist",
    });
  });
  it("SHOULD count a ticked row at once AND keep it in the section", async () => {
    const { useCases } = jest.requireMock("@application/useCases");
    useCases.setChecklistItemDoneUseCase.execute.mockResolvedValue({});
    const { result } = setup();

    await act(async () => result.current.onToggle(result.current.rows[0]));

    expect(result.current.counts.done).toBe(2);
    expect(result.current.rows[0].state).toBe(ChecklistState.DONE);
    expect(result.current.justDone).toEqual(["ci-1"]);
  });
  it("SHOULD be read only WHEN the trip is or the server says so", () => {
    expect(setup(false).result.current.canWrite).toBe(false);

    checklist.reset().withData(checklistFixture({ canWrite: false }));
    expect(setup().result.current.canWrite).toBe(false);
  });
  it("SHOULD say empty, loading AND error", () => {
    checklist.reset().withData(
      checklistFixture({
        counts: { done: 0, dueSoon: 0, late: 0, noDeadline: 0, total: 0 },
        items: [],
      }),
    );
    expect(setup().result.current.isEmpty).toBe(true);

    checklist.reset().withIsFetching(true);
    expect(setup().result.current.isLoading).toBe(true);

    checklist.reset().withError();
    expect(setup().result.current.errorKey).toBe("travel.checklist.error");
  });
});
