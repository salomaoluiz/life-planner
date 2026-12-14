import { router } from "expo-router";

import { act, renderHook } from "@tests";
import { modalNavigation } from "@tests/modalNavigation";

import { useQuery } from "@infrastructure/fetcher";
import UseQueryFixture from "@infrastructure/fetcher/mocks/useQuery.fixture";

import { packingFixture, tripFixture } from "../../../mocks/fixtures";
import usePackingSectionViewModel from "./usePackingSectionViewModel";

jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));
jest.mock("@infrastructure/fetcher");
jest.mock("@application/useCases", () => ({
  useCases: { getTripPackingUseCase: { execute: jest.fn() } },
}));

const packing = new UseQueryFixture<unknown>();

function setup(canWrite = true) {
  jest.mocked(useQuery).mockReturnValue(packing.build() as never);

  return renderHook(() => usePackingSectionViewModel(tripFixture(), canWrite));
}

beforeEach(() => {
  jest.clearAllMocks();
  packing.reset().withData(packingFixture({ items: undefined }));
});

describe("usePackingSectionViewModel (spec 156 FR 22)", () => {
  it("SHOULD give the counts AND at most four category cards", () => {
    const many = Array.from({ length: 6 }, (_, index) => ({
      key: `c${index}`,
      name: `C${index}`,
      packed: 0,
      total: 1,
    }));

    packing
      .reset()
      .withData(packingFixture({ categories: many, items: undefined }));

    const { result } = setup();

    expect(result.current.cards).toHaveLength(4);
    expect(result.current.more).toBe(2);
    expect(result.current.counts.total).toBe(3);
    expect(result.current.canWrite).toBe(true);
  });
  it("SHOULD open the modals AND the packing screen", () => {
    const { result } = setup();

    act(() => result.current.onAdd());
    act(() => result.current.onApply());
    act(() => result.current.onOpen());

    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "travel_packing_item",
      { tripId: "trip-1" },
    );
    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "travel_packing_apply",
      { tripId: "trip-1" },
    );
    expect(router.push).toHaveBeenCalledWith({
      params: { id: "trip-1" },
      pathname: "/travel/trip/[id]/packing",
    });
  });
  it("SHOULD be read only WHEN the trip or the list says so, AND be empty with no items", () => {
    expect(setup(false).result.current.canWrite).toBe(false);

    packing.reset().withData(
      packingFixture({
        canWrite: false,
        counts: { packed: 0, toBuy: 0, total: 0 },
        items: undefined,
      }),
    );

    const { result } = setup();

    expect(result.current.canWrite).toBe(false);
    expect(result.current.isEmpty).toBe(true);
  });
  it("SHOULD show the error only without data AND retry", async () => {
    packing.reset().withError();

    const { result } = setup();

    expect(result.current.errorKey).toBe("travel.packing.error");
    await act(async () => result.current.onRetry());
  });
});
