import { router, useLocalSearchParams } from "expo-router";

import { act, renderHook } from "@tests";
import { modalNavigation } from "@tests/modalNavigation";

import { useCases } from "@application/useCases";
import { useQuery } from "@infrastructure/fetcher";
import UseQueryFixture from "@infrastructure/fetcher/mocks/useQuery.fixture";
import invalidateTravel from "@screens/Travel/hooks/invalidateTravel";

import { packingFixture, tripFixture } from "../../mocks/fixtures";
import usePackingViewModel from "./usePackingViewModel";

jest.mock("expo-router", () => ({
  router: { replace: jest.fn() },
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
    clearPackingItemPackedUseCase: { execute: jest.fn() },
    createPackingItemsUseCase: { execute: jest.fn() },
    getTripPackingUseCase: { execute: jest.fn() },
    getTripUseCase: { execute: jest.fn() },
    renamePackingCategoryUseCase: { execute: jest.fn() },
    setPackingItemPackedUseCase: { execute: jest.fn() },
    unpackTripItemsUseCase: { execute: jest.fn() },
    updatePackingItemUseCase: { execute: jest.fn() },
  },
}));

const trip = new UseQueryFixture<unknown>();
const packing = new UseQueryFixture<unknown>();

function setup() {
  jest.mocked(useLocalSearchParams).mockReturnValue({ id: "trip-1" });
  jest
    .mocked(useQuery)
    .mockImplementation(((props: { cacheKey: string[] }) =>
      props.cacheKey.includes("packing")
        ? packing.build()
        : trip.build()) as never);

  return renderHook(() => usePackingViewModel());
}

beforeEach(() => {
  jest.clearAllMocks();
  trip.reset().withData(tripFixture());
  packing.reset().withData(packingFixture());
  jest
    .mocked(useCases.createPackingItemsUseCase.execute)
    .mockResolvedValue({ items: [] });
  jest
    .mocked(useCases.updatePackingItemUseCase.execute)
    .mockResolvedValue({} as never);
  jest
    .mocked(useCases.renamePackingCategoryUseCase.execute)
    .mockResolvedValue({ updated: 1 });
  jest
    .mocked(useCases.unpackTripItemsUseCase.execute)
    .mockResolvedValue({ unpacked: 1 });
  jest
    .mocked(useCases.setPackingItemPackedUseCase.execute)
    .mockResolvedValue({} as never);
});

describe("usePackingViewModel (spec 156 FR 23)", () => {
  it("SHOULD start on the missing tab with the counts, the groups AND the person chips", () => {
    const { result } = setup();

    expect(result.current.tab).toBe("missing");
    expect(result.current.counts).toEqual({ packed: 1, toBuy: 1, total: 3 });
    expect(result.current.groups.map((group) => group.key)).toEqual([
      "clothes",
      "toiletries",
    ]);
    expect(result.current.tabs.map((tab) => tab.count)).toEqual([2, 3, 1]);
    expect(result.current.people.map((person) => person.testID)).toEqual([
      "all",
      "me",
      "0",
      "shared",
      "toBuy",
    ]);
    expect(result.current.canWrite).toBe(true);
    expect(result.current.tripDays).toBe(15);
  });
  it("SHOULD filter by tab AND by person", () => {
    const { result } = setup();

    act(() => result.current.onTab("packed"));
    expect(result.current.groups).toHaveLength(1);
    act(() => result.current.onTab("all"));
    act(() => result.current.onPerson("toBuy"));
    expect(result.current.groups.map((group) => group.key)).toEqual([
      "toiletries",
    ]);
    act(() => result.current.onPerson("tr-1"));
    expect(result.current.unpackScope).toBe("TRAVELER");
    expect(result.current.unpackName).toBe("Ana");
  });
  it("SHOULD open the modals, the item AND go back to the trip", () => {
    const { result } = setup();

    act(() => result.current.onAdd());
    act(() => result.current.onApply());
    act(() => result.current.onSaveAsTemplate());
    act(() => result.current.onEdit(packingFixture().items![0]));
    act(() => result.current.onBack());

    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "travel_packing_item",
      { tripId: "trip-1" },
    );
    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "travel_packing_apply",
      { tripId: "trip-1" },
    );
    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "travel_packing_save_template",
      { tripId: "trip-1" },
    );
    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "travel_packing_item",
      { itemId: "pk-1", tripId: "trip-1" },
    );
    expect(router.replace).toHaveBeenCalled();
  });
  it("SHOULD pass the traveler of the person filter to the apply modal AND to a quick add", async () => {
    const { result } = setup();

    act(() => result.current.onPerson("tr-1"));
    act(() => result.current.onApply());
    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "travel_packing_apply",
      {
        travelerId: "tr-1",
        tripId: "trip-1",
      },
    );

    act(() => result.current.onDraftChange("clothes", "  Scarf "));
    await act(async () => result.current.onQuickAdd("Clothes", "clothes"));

    expect(useCases.createPackingItemsUseCase.execute).toHaveBeenCalledWith({
      category: "Clothes",
      name: "Scarf",
      travelerId: "tr-1",
      tripId: "trip-1",
    });
    expect(invalidateTravel).toHaveBeenCalled();
    expect(result.current.drafts.clothes).toBe("");
  });
  it("SHOULD add shared from the everyone filter AND ignore an empty quick add", async () => {
    const { result } = setup();

    await act(async () => result.current.onQuickAdd("Clothes", "clothes"));
    expect(useCases.createPackingItemsUseCase.execute).not.toHaveBeenCalled();

    act(() => result.current.onDraftChange("clothes", "Scarf"));
    await act(async () => result.current.onQuickAdd("Clothes", "clothes"));
    expect(useCases.createPackingItemsUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({ travelerId: undefined }),
    );
  });
  it("SHOULD clear the to buy flag from the Bought action", async () => {
    const { result } = setup();

    await act(async () => result.current.onBought(packingFixture().items![2]));

    expect(useCases.updatePackingItemUseCase.execute).toHaveBeenCalledWith({
      id: "pk-3",
      toBuy: false,
    });
  });
  it("SHOULD repack for the scope after the confirmation AND cancel it", async () => {
    const { result } = setup();

    act(() => result.current.onUnpackRequest());
    expect(result.current.confirmUnpack).toBe(true);
    expect(result.current.unpackCount).toBe(1);
    act(() => result.current.onUnpackCancel());
    expect(result.current.confirmUnpack).toBe(false);

    act(() => result.current.onUnpackRequest());
    await act(async () => result.current.onUnpackConfirm());

    expect(useCases.unpackTripItemsUseCase.execute).toHaveBeenCalledWith({
      scope: "ALL",
      tripId: "trip-1",
    });
    expect(result.current.confirmUnpack).toBe(false);
  });
  it("SHOULD rename a category with the text typed AND cancel", async () => {
    const { result } = setup();

    act(() => result.current.onRenameOpen("clothes", "Clothes"));
    expect(result.current.renameText).toBe("Clothes");
    act(() => result.current.onRenameCancel());
    expect(result.current.renaming).toBeUndefined();

    await act(async () => result.current.onRenameSave());
    expect(
      useCases.renamePackingCategoryUseCase.execute,
    ).not.toHaveBeenCalled();

    act(() => result.current.onRenameOpen("clothes", "Clothes"));
    act(() => result.current.onRenameText(" Cold clothes "));
    await act(async () => result.current.onRenameSave());

    expect(useCases.renamePackingCategoryUseCase.execute).toHaveBeenCalledWith({
      from: "Clothes",
      to: "Cold clothes",
      tripId: "trip-1",
    });
  });
  it("SHOULD flag a failed action AND dismiss it", async () => {
    jest
      .mocked(useCases.unpackTripItemsUseCase.execute)
      .mockRejectedValue(new Error("x"));
    const { result } = setup();

    await act(async () => result.current.onUnpackConfirm());
    expect(result.current.actionFailed).toBe(true);
    act(() => result.current.onDismissFailure());
    expect(result.current.actionFailed).toBe(false);
  });
  it("SHOULD tick an item with the optimistic overlay", async () => {
    const { result } = setup();

    await act(async () => result.current.onToggle(packingFixture().items![1]));

    expect(useCases.setPackingItemPackedUseCase.execute).toHaveBeenCalledWith(
      "pk-2",
    );
  });
  it("SHOULD be read only WHEN the server says so, AND show the empty AND error states", () => {
    packing.reset().withData(
      packingFixture({
        canWrite: false,
        counts: { packed: 0, toBuy: 0, total: 0 },
        items: [],
      }),
    );
    const empty = setup().result.current;

    expect(empty.canWrite).toBe(false);
    expect(empty.isEmpty).toBe(true);

    packing.reset().withError();
    expect(setup().result.current.errorKey).toBe("travel.packing.error");
  });
});
