import { useLocalSearchParams } from "expo-router";

import { act, renderHook } from "@tests";
import { modalNavigation } from "@tests/modalNavigation";

import { TripRefused } from "@domain/entities/errors";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import UseMutationFixture from "@infrastructure/fetcher/mocks/useMutation.fixture";
import UseQueryFixture from "@infrastructure/fetcher/mocks/useQuery.fixture";
import invalidateTravel from "@screens/Travel/hooks/invalidateTravel";

import { checklistFixture, tripFixture } from "../../../mocks/fixtures";
import useChecklistItemViewModel from "./useChecklistItemViewModel";

jest.mock("expo-router", () => ({ useLocalSearchParams: jest.fn() }));
jest.mock("@infrastructure/fetcher");
jest.mock("@screens/Travel/hooks/invalidateTravel");
jest.mock("@application/useCases", () => ({
  useCases: {
    createChecklistItemsUseCase: { execute: jest.fn(), uniqueName: "create" },
    deleteChecklistItemUseCase: { execute: jest.fn(), uniqueName: "delete" },
    getTripChecklistUseCase: { execute: jest.fn() },
    getTripUseCase: { execute: jest.fn() },
    updateChecklistItemUseCase: { execute: jest.fn(), uniqueName: "update" },
  },
}));

const trip = new UseQueryFixture<unknown>();
const checklist = new UseQueryFixture<unknown>();
const create = new UseMutationFixture<unknown, unknown>();
const update = new UseMutationFixture<unknown, unknown>();
const remove = new UseMutationFixture<unknown, unknown>();

function setup(params: Record<string, string> = {}) {
  jest
    .mocked(useLocalSearchParams)
    .mockReturnValue({ tripId: "trip-1", ...params });
  jest
    .mocked(useQuery)
    .mockImplementation(((props: { cacheKey: string[] }) =>
      props.cacheKey.includes("checklist")
        ? checklist.build()
        : trip.build()) as never);
  jest
    .mocked(useMutation)
    .mockImplementation(((props: { cacheKey: string[] }) =>
      ({ create, delete: remove, update })[
        props.cacheKey[0] as "create"
      ].build()) as never);

  return renderHook(() => useChecklistItemViewModel());
}

beforeEach(() => {
  jest.clearAllMocks();
  trip.reset().withData(tripFixture());
  checklist.reset().withData(checklistFixture());
  create.reset();
  update.reset();
  remove.reset();
});

describe("useChecklistItemViewModel (spec 155 FR 19)", () => {
  it("SHOULD refuse an empty title AND a deadline out of 0 to 365", () => {
    const { result } = setup();

    act(() => result.current.onSave());
    expect(result.current.titleError).toBe(true);
    expect(create.value.mutate).not.toHaveBeenCalled();

    act(() => result.current.onTitleChange("Keys"));
    act(() => result.current.onDeadlineChange("days"));
    act(() => result.current.onDaysChange("400"));
    act(() => result.current.onSave());
    expect(result.current.daysError).toBe(true);
  });
  it("SHOULD create with the deadline, the group, the note AND the responsible", () => {
    const { result } = setup();

    act(() => result.current.onTitleChange("  Insurance "));
    act(() => result.current.onGroupChange("HEALTH"));
    act(() => result.current.onDeadlineChange("days"));
    act(() => result.current.onDaysChange("3a0"));
    act(() => result.current.onNotesChange(" call them "));
    act(() => result.current.onTravelerChange("tr-2"));
    act(() => result.current.onSave());

    expect(result.current.dueDate).toBe("2027-03-13");
    expect(create.value.mutate).toHaveBeenCalledWith({
      daysBefore: 30,
      group: "HEALTH",
      notes: "call them",
      perTraveler: undefined,
      title: "Insurance",
      travelerId: "tr-2",
      tripId: "trip-1",
    });
  });
  it("SHOULD create one for each traveler AND drop the responsible", () => {
    const { result } = setup();

    act(() => result.current.onTravelerChange("tr-2"));
    act(() => result.current.onPerTravelerChange());
    act(() => result.current.onTitleChange("Passport"));
    act(() => result.current.onSave());

    expect(create.value.mutate).toHaveBeenCalledWith(
      expect.objectContaining({ perTraveler: true, travelerId: undefined }),
    );
  });
  it("SHOULD fill the form of an existing item AND update it clearing the deadline", () => {
    const { result } = setup({ itemId: "ci-1" });

    expect(result.current.isEditing).toBe(true);
    expect(result.current.title).toBe("Passport valid for 6 months");
    expect(result.current.deadline).toBe("days");
    expect(result.current.days).toBe("90");
    expect(result.current.travelerId).toBe("tr-1");

    act(() => result.current.onDeadlineChange("none"));
    act(() => result.current.onSave());

    expect(update.value.mutate).toHaveBeenCalledWith(
      expect.objectContaining({
        daysBefore: null,
        id: "ci-1",
        travelerId: "tr-1",
      }),
    );
  });
  it("SHOULD delete after the confirmation", () => {
    const { result } = setup({ itemId: "ci-1" });

    act(() => result.current.onDeleteRequest());
    expect(result.current.confirmDelete).toBe(true);
    act(() => result.current.onDeleteConfirm());
    expect(remove.value.mutate).toHaveBeenCalledWith("ci-1");
    act(() => result.current.onDeleteCancel());
    expect(result.current.confirmDelete).toBe(false);
  });
  it("SHOULD read the note on the phone AND say not found for an unknown item", () => {
    const { result } = setup({ itemId: "nope" });

    expect(result.current.isNotFound).toBe(true);
    act(() => result.current.onShowNotes());
    expect(result.current.showNotes).toBe(true);
  });
  it("SHOULD invalidate AND close WHEN the write succeeds", () => {
    create.value.status = "success";
    setup();

    expect(invalidateTravel).toHaveBeenCalled();
    expect(modalNavigation.closeModal).toHaveBeenCalled();
  });
  it("SHOULD map the limit AND any other failure", () => {
    create.value.error = new TripRefused("TRIP_CHECKLIST_LIMIT") as never;
    expect(setup().result.current.failureKey).toBe(
      "travel.checklistForm.limit",
    );

    create.value.error = new Error("x") as never;
    expect(setup().result.current.failureKey).toBe(
      "travel.checklistForm.error",
    );

    create.value.error = new TripRefused("CHECKLIST_TRAVELER_INVALID") as never;
    expect(setup().result.current.failureKey).toBe(
      "travel.checklistForm.error",
    );
  });
});
