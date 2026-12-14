import { useLocalSearchParams } from "expo-router";

import { act, renderHook } from "@tests";
import { modalNavigation } from "@tests/modalNavigation";

import { useCases } from "@application/useCases";
import { TripRefused } from "@domain/entities/errors";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import UseMutationFixture from "@infrastructure/fetcher/mocks/useMutation.fixture";
import UseQueryFixture from "@infrastructure/fetcher/mocks/useQuery.fixture";
import invalidateTravel from "@screens/Travel/hooks/invalidateTravel";

import {
  packingFixture,
  packingTemplatesFixture,
} from "../../../mocks/fixtures";
import usePackingApplyViewModel from "./usePackingApplyViewModel";

jest.mock("expo-router", () => ({ useLocalSearchParams: jest.fn() }));
jest.mock("@infrastructure/fetcher");
jest.mock("@screens/Travel/hooks/invalidateTravel");
jest.mock("@application/useCases", () => ({
  useCases: {
    applyPackingTemplatesUseCase: { execute: jest.fn(), uniqueName: "apply" },
    getPackingTemplatesUseCase: { execute: jest.fn() },
    getPackingTemplateUseCase: { execute: jest.fn() },
    getTripPackingUseCase: { execute: jest.fn() },
  },
}));

const packing = new UseQueryFixture<unknown>();
const templates = new UseQueryFixture<unknown>();
const apply = new UseMutationFixture<unknown, unknown>();

function setup(params: Record<string, string> = {}) {
  jest
    .mocked(useLocalSearchParams)
    .mockReturnValue({ tripId: "trip-1", ...params });
  jest
    .mocked(useQuery)
    .mockImplementation(((props: { cacheKey: string[] }) =>
      props.cacheKey.includes("templates")
        ? templates.build()
        : packing.build()) as never);
  jest.mocked(useMutation).mockReturnValue(apply.build() as never);

  return renderHook(() => usePackingApplyViewModel());
}

beforeEach(() => {
  jest.clearAllMocks();
  packing
    .reset()
    .withData(
      packingFixture({ counts: { packed: 0, toBuy: 0, total: 0 }, items: [] }),
    );
  templates.reset().withData(packingTemplatesFixture());
  apply.reset();
  jest.mocked(useCases.getPackingTemplateUseCase.execute).mockResolvedValue({
    canWrite: true,
    template: {
      id: "pt-1",
      items: [
        {
          category: "Clothes",
          name: "Scarf",
          perTraveler: true,
          quantityMode: "NONE" as never,
        },
      ],
      name: "My bag",
      ownerId: "u-1",
      ownerType: "USER" as never,
    },
  });
});

describe("usePackingApplyViewModel (spec 156 section 8)", () => {
  it("SHOULD start with the preset selected on an empty list AND preview what will be created", () => {
    const { result } = setup();

    expect(result.current.isSelected("preset:BASIC")).toBe(true);
    expect(result.current.canStartEmpty).toBe(true);
    expect(result.current.preview.created).toBe(2);
    expect(
      result.current.preview.categories.map((category) => category.name),
    ).toEqual(["Clothes", "Toiletries"]);
  });
  it("SHOULD start with nothing selected WHEN the list already has items", () => {
    packing.reset().withData(packingFixture());

    const { result } = setup();

    expect(result.current.isSelected("preset:BASIC")).toBe(false);
    expect(result.current.canStartEmpty).toBe(false);
    expect(result.current.preview.created).toBe(0);
  });
  it("SHOULD read the items of an own template AND expand one per traveler", async () => {
    const { result } = setup();

    await act(async () => result.current.onToggle("template:pt-1"));

    expect(useCases.getPackingTemplateUseCase.execute).toHaveBeenCalledWith(
      "pt-1",
    );
    expect(result.current.preview.created).toBe(4);
  });
  it("SHOULD pick the whose AND send it with the selection", () => {
    const { result } = setup({ travelerId: "tr-1" });

    expect(result.current.target).toBe("tr-1");

    act(() => result.current.onTarget("shared"));
    expect(result.current.target).toBeUndefined();
    act(() => result.current.onTarget("tr-2"));
    act(() => result.current.onApply());

    expect(apply.value.mutate).toHaveBeenCalledWith({
      locale: "en-US",
      templates: [{ preset: "BASIC" }],
      travelerId: "tr-2",
      tripId: "trip-1",
    });
  });
  it("SHOULD send null for a shared target AND an own template id", async () => {
    const { result } = setup();

    await act(async () => result.current.onToggle("preset:BASIC"));
    await act(async () => result.current.onToggle("template:pt-1"));
    act(() => result.current.onApply());

    expect(apply.value.mutate).toHaveBeenCalledWith({
      locale: "en-US",
      templates: [{ templateId: "pt-1" }],
      travelerId: null,
      tripId: "trip-1",
    });
  });
  it("SHOULD limit the selection to five templates", () => {
    const { result } = setup();

    ["a", "b", "c", "d", "e"].forEach((key) =>
      act(() => result.current.onToggle(`preset:${key}`)),
    );

    expect(result.current.selectedCount).toBe(5);
  });
  it("SHOULD invalidate AND close WHEN the apply succeeds", () => {
    apply.value.status = "success";
    setup();

    expect(invalidateTravel).toHaveBeenCalled();
    expect(modalNavigation.closeModal).toHaveBeenCalled();
  });
  it("SHOULD map the limit AND any other failure", () => {
    apply.value.error = new TripRefused("TRIP_PACKING_LIMIT") as never;
    expect(setup().result.current.failureKey).toBe("travel.packingForm.limit");

    apply.value.error = new Error("x") as never;
    expect(setup().result.current.failureKey).toBe("travel.packingApply.error");
  });
  it("SHOULD be loading until the list and the templates arrive", () => {
    packing.reset();
    expect(setup().result.current.isLoading).toBe(true);
  });
});
