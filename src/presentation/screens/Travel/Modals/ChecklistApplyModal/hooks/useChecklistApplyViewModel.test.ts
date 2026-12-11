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
  checklistFixture,
  checklistTemplatesFixture,
  tripFixture,
} from "../../../mocks/fixtures";
import useChecklistApplyViewModel from "./useChecklistApplyViewModel";

jest.mock("expo-router", () => ({ useLocalSearchParams: jest.fn() }));
jest.mock("@infrastructure/fetcher");
jest.mock("@screens/Travel/hooks/invalidateTravel");
jest.mock("@application/useCases", () => ({
  useCases: {
    applyChecklistTemplatesUseCase: { execute: jest.fn(), uniqueName: "apply" },
    getChecklistTemplatesUseCase: { execute: jest.fn() },
    getChecklistTemplateUseCase: { execute: jest.fn() },
    getTripChecklistUseCase: { execute: jest.fn() },
    getTripUseCase: { execute: jest.fn() },
  },
}));

const trip = new UseQueryFixture<unknown>();
const checklist = new UseQueryFixture<unknown>();
const templates = new UseQueryFixture<unknown>();
const apply = new UseMutationFixture<unknown, unknown>();

function setup() {
  jest.mocked(useLocalSearchParams).mockReturnValue({ tripId: "trip-1" });
  jest.mocked(useQuery).mockImplementation(((props: { cacheKey: string[] }) => {
    if (props.cacheKey.includes("templates")) {
      return templates.build();
    }

    return props.cacheKey.includes("checklist")
      ? checklist.build()
      : trip.build();
  }) as never);
  jest.mocked(useMutation).mockReturnValue(apply.build() as never);

  return renderHook(() => useChecklistApplyViewModel());
}

beforeEach(() => {
  jest.clearAllMocks();
  trip.reset().withData(tripFixture());
  checklist.reset().withData(checklistFixture({ items: [] }));
  templates.reset().withData(checklistTemplatesFixture());
  apply.reset();
});

describe("useChecklistApplyViewModel (spec 155 FR 15)", () => {
  it("SHOULD start with the suggested preset selected AND preview what it creates", () => {
    const { result } = setup();

    expect(result.current.isSelected("preset:INTERNATIONAL")).toBe(true);
    // 1 per-traveler item x 2 travelers + 1 shared item
    expect(result.current.preview).toMatchObject({
      created: 3,
      more: 0,
      skipped: 0,
    });
    expect(result.current.canStartEmpty).toBe(true);
    expect(result.current.travelerCount).toBe(2);
  });
  it("SHOULD skip what the checklist already has", () => {
    checklist.reset().withData(
      checklistFixture({
        items: [
          {
            group: "MONEY" as never,
            id: "x",
            state: "NO_DEADLINE" as never,
            title: "Tell the bank about the trip",
          },
        ],
      }),
    );
    const { result } = setup();

    expect(result.current.preview).toMatchObject({ created: 2, skipped: 1 });
    expect(result.current.canStartEmpty).toBe(false);
  });
  it("SHOULD load the items of an own template when it is picked", async () => {
    jest
      .mocked(useCases.getChecklistTemplateUseCase.execute)
      .mockResolvedValue({
        canWrite: true,
        template: {
          id: "tp-1",
          items: [
            { group: "HOME" as never, perTraveler: false, title: "Pets" },
          ],
          name: "Europe",
          ownerId: "u-1",
          ownerType: "USER" as never,
        },
      });
    const { result } = setup();

    await act(async () => result.current.onToggle("template:tp-1"));

    expect(useCases.getChecklistTemplateUseCase.execute).toHaveBeenCalledWith(
      "tp-1",
    );
    expect(result.current.preview.created).toBe(4);
  });
  it("SHOULD unpick a template AND hold at 5", () => {
    const { result } = setup();

    act(() => result.current.onToggle("preset:INTERNATIONAL"));
    expect(result.current.selectedCount).toBe(0);

    ["a", "b", "c", "d", "e", "f"].forEach((key) =>
      act(() => result.current.onToggle(`preset:${key}`)),
    );
    expect(result.current.selectedCount).toBe(5);
  });
  it("SHOULD send the picked templates with the language", () => {
    const { result } = setup();

    act(() => result.current.onToggle("template:tp-1"));
    act(() => result.current.onApply());

    expect(apply.value.mutate).toHaveBeenCalledWith({
      locale: "en-US",
      templates: [{ preset: "INTERNATIONAL" }, { templateId: "tp-1" }],
      tripId: "trip-1",
    });
  });
  it("SHOULD read the lists again WHEN the apply succeeded", () => {
    apply.value.status = "success";
    apply.value.data = { created: 3, skipped: 1 };
    const { result } = setup();

    expect(invalidateTravel).toHaveBeenCalled();
    expect(result.current.result).toEqual({ created: 3, skipped: 1 });
    act(() => result.current.onClose());
    expect(modalNavigation.closeModal).toHaveBeenCalled();
  });
  it("SHOULD map the limit AND any other failure", () => {
    apply.value.error = new TripRefused("TRIP_CHECKLIST_LIMIT") as never;
    expect(setup().result.current.failureKey).toBe(
      "travel.checklistForm.limit",
    );

    apply.value.error = new Error("x") as never;
    expect(setup().result.current.failureKey).toBe(
      "travel.checklistApply.error",
    );
  });
});
