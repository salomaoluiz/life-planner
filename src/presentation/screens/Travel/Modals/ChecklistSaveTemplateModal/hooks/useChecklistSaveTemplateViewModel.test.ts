import { useLocalSearchParams } from "expo-router";

import { act, renderHook } from "@tests";
import { modalNavigation } from "@tests/modalNavigation";

import { TripRefused } from "@domain/entities/errors";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import UseMutationFixture from "@infrastructure/fetcher/mocks/useMutation.fixture";
import UseQueryFixture from "@infrastructure/fetcher/mocks/useQuery.fixture";
import useOwners from "@presentation/hooks/useOwners";
import invalidateTravel from "@screens/Travel/hooks/invalidateTravel";

import { tripFixture } from "../../../mocks/fixtures";
import useChecklistSaveTemplateViewModel from "./useChecklistSaveTemplateViewModel";

jest.mock("expo-router", () => ({ useLocalSearchParams: jest.fn() }));
jest.mock("@infrastructure/fetcher");
jest.mock("@presentation/hooks/useOwners");
jest.mock("@screens/Travel/hooks/invalidateTravel");
jest.mock("@application/useCases", () => ({
  useCases: {
    getTripUseCase: { execute: jest.fn() },
    saveTripChecklistAsTemplateUseCase: {
      execute: jest.fn(),
      uniqueName: "save",
    },
  },
}));

const trip = new UseQueryFixture<unknown>();
const owners = new UseQueryFixture<unknown>();
const save = new UseMutationFixture<unknown, unknown>();

function setup() {
  jest.mocked(useLocalSearchParams).mockReturnValue({ tripId: "trip-1" });
  jest.mocked(useQuery).mockReturnValue(trip.build() as never);
  jest.mocked(useOwners).mockReturnValue(owners.build() as never);
  jest.mocked(useMutation).mockReturnValue(save.build() as never);

  return renderHook(() => useChecklistSaveTemplateViewModel());
}

beforeEach(() => {
  jest.clearAllMocks();
  trip.reset().withData(tripFixture());
  owners.reset().withData([
    { id: "u-1", name: "Me", type: "USER" },
    { id: "f-1", name: "Family", type: "FAMILY" },
  ]);
  save.reset();
});

describe("useChecklistSaveTemplateViewModel (spec 155 FR 13)", () => {
  it("SHOULD default to the owner of the trip AND list the owners", () => {
    const { result } = setup();

    expect(result.current.owner).toBe("FAMILY:f-1");
    expect(result.current.options).toHaveLength(2);
  });
  it("SHOULD refuse an empty name", () => {
    const { result } = setup();

    act(() => result.current.onSave());

    expect(result.current.nameError).toBe(true);
    expect(save.value.mutate).not.toHaveBeenCalled();
  });
  it("SHOULD save with the name AND the chosen owner", () => {
    const { result } = setup();

    act(() => result.current.onNameChange("  Europe "));
    act(() => result.current.onOwnerChange("USER:u-1"));
    act(() => result.current.onSave());

    expect(save.value.mutate).toHaveBeenCalledWith({
      name: "Europe",
      ownerId: "u-1",
      ownerType: "USER",
      tripId: "trip-1",
    });
  });
  it("SHOULD read the lists again AND close WHEN it was saved", () => {
    save.value.status = "success";
    setup();

    expect(invalidateTravel).toHaveBeenCalled();
    expect(modalNavigation.closeModal).toHaveBeenCalled();
  });
  it("SHOULD map the name in use, the size AND any other failure", () => {
    save.value.error = new TripRefused(
      "CHECKLIST_TEMPLATE_NAME_IN_USE",
    ) as never;
    expect(setup().result.current.failureKey).toBe(
      "travel.checklistTemplate.nameInUse",
    );

    save.value.error = new TripRefused("CHECKLIST_TEMPLATE_TOO_LARGE") as never;
    expect(setup().result.current.failureKey).toBe(
      "travel.checklistTemplate.tooLarge",
    );

    save.value.error = new Error("x") as never;
    expect(setup().result.current.failureKey).toBe(
      "travel.checklistTemplate.error",
    );
  });
  it("SHOULD not save WHEN there is no owner yet", () => {
    owners.reset().withData([]);
    const { result } = setup();

    act(() => result.current.onNameChange("x"));
    act(() => result.current.onSave());

    expect(save.value.mutate).not.toHaveBeenCalled();
  });
});
