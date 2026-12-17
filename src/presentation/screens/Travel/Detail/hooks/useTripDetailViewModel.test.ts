import { router, useLocalSearchParams } from "expo-router";

import { act, renderHook } from "@tests";
import { modalNavigation } from "@tests/modalNavigation";

import { useUser } from "@application/providers/user";
import { TripHasDatedData } from "@domain/entities/errors";
import { Trip, TripStatus } from "@domain/entities/travel/TripEntities";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import UseMutationFixture from "@infrastructure/fetcher/mocks/useMutation.fixture";
import UseQueryFixture from "@infrastructure/fetcher/mocks/useQuery.fixture";
import useOwners from "@presentation/hooks/useOwners";
import invalidateTravel from "@screens/Travel/hooks/invalidateTravel";
import {
  dismissIdeaReference,
  isIdeaReferenceDismissed,
} from "@screens/Travel/models/ideaReferenceDismissal";
import {
  dismissSuggestion,
  isSuggestionDismissed,
} from "@screens/Travel/models/suggestionDismissal";

import { owners, tripFixture } from "../../mocks/fixtures";
import useTripDetailViewModel from "./useTripDetailViewModel";

jest.mock("expo-router", () => ({
  router: { push: jest.fn(), replace: jest.fn() },
  useLocalSearchParams: jest.fn(),
}));
jest.mock("@infrastructure/fetcher");
jest.mock("@application/providers/user");
jest.mock("@presentation/hooks/useOwners");
jest.mock("@screens/Travel/hooks/invalidateTravel");
jest.mock("@screens/Travel/models/ideaReferenceDismissal");
jest.mock("@screens/Travel/models/suggestionDismissal");
jest.mock("@presentation/i18n", () => ({
  useTranslationLocale: () => ({ getLocale: () => ({ languageTag: "en-US" }) }),
}));
jest.mock("@application/useCases", () => ({
  useCases: {
    deleteTripUseCase: { execute: jest.fn(), uniqueName: "del" },
    getTripUseCase: { execute: jest.fn(), uniqueName: "get" },
    setTravelModeUseCase: { execute: jest.fn(), uniqueName: "mode" },
    updateTripUseCase: { execute: jest.fn(), uniqueName: "upd" },
  },
}));

const trip = new UseQueryFixture<Trip>();
const update = new UseMutationFixture<unknown, unknown>();
const remove = new UseMutationFixture<unknown, unknown>();
const setMode = new UseMutationFixture<unknown, unknown>();

function setup(overrides: Partial<Trip> = {}) {
  trip.reset().withData(tripFixture(overrides));
  jest.mocked(useQuery).mockImplementation((() => trip.build()) as never);

  return renderHook(() => useTripDetailViewModel());
}

beforeEach(() => {
  jest.clearAllMocks();
  update.reset();
  remove.reset();
  setMode.reset();
  jest.mocked(useLocalSearchParams).mockReturnValue({ id: "trip-1" });
  jest
    .mocked(useUser)
    .mockReturnValue({ data: { profile: { id: "u-1" } } } as never);
  jest.mocked(useOwners).mockReturnValue({ data: owners } as never);
  jest.mocked(isSuggestionDismissed).mockReturnValue(false);
  jest.mocked(isIdeaReferenceDismissed).mockReturnValue(false);
  jest.mocked(useMutation).mockImplementation(((props: {
    cacheKey: string[];
  }) => {
    if (props.cacheKey[0] === "del") {
      return remove.build();
    }

    return props.cacheKey[0] === "mode" ? setMode.build() : update.build();
  }) as never);
});

describe("useTripDetailViewModel", () => {
  it("SHOULD describe the trip with its travelers, marking the user as You", () => {
    const { result } = setup();

    expect(result.current.model?.name).toBe("Portugal trip");
    expect(result.current.canWrite).toBe(true);
    expect(result.current.travelers).toEqual([
      {
        id: "tr-1",
        isYou: true,
        labelKey: "travel.traveler.member",
        name: "Ana",
      },
      {
        id: "tr-2",
        isYou: false,
        labelKey: "travel.traveler.guest",
        name: "João",
      },
    ]);
    expect(result.current.banner).toBeUndefined();
  });

  it("SHOULD label a guest that left the family", () => {
    const { result } = setup({
      travelers: [
        { formerMember: true, id: "x", kind: "GUEST" as never, name: "Old" },
      ],
    });

    expect(result.current.travelers[0].labelKey).toBe(
      "travel.traveler.formerMember",
    );
  });

  it("SHOULD offer the suggestion as a banner AND apply it through a status change", () => {
    const { result } = setup({ suggestedStatus: TripStatus.IN_PROGRESS });

    expect(result.current.banner).toMatchObject({
      actionKey: "travel.suggestion.startAction",
      messageKey: "travel.suggestion.start",
      status: TripStatus.IN_PROGRESS,
    });

    act(() => result.current.onBannerAccept());

    expect(update.value.mutate).toHaveBeenCalledWith({
      id: "trip-1",
      status: TripStatus.IN_PROGRESS,
      today: expect.any(String),
    });
  });

  it("SHOULD word the finish suggestion AND hide it with Not now, remembering it on the device", () => {
    const { result } = setup({ suggestedStatus: TripStatus.DONE });

    expect(result.current.banner?.messageKey).toBe("travel.suggestion.finish");

    act(() => result.current.onBannerDismiss());

    expect(dismissSuggestion).toHaveBeenCalledWith("trip-1", TripStatus.DONE);
    expect(result.current.banner).toBeUndefined();
  });

  it("SHOULD not show a dismissed suggestion, nor any suggestion on a read only trip", () => {
    jest.mocked(isSuggestionDismissed).mockReturnValue(true);

    expect(
      setup({ suggestedStatus: TripStatus.DONE }).result.current.banner,
    ).toBeUndefined();

    jest.mocked(isSuggestionDismissed).mockReturnValue(false);

    const readOnly = setup({ readOnly: true, suggestedStatus: TripStatus.DONE })
      .result.current;

    expect(readOnly.banner).toBeUndefined();
    expect(readOnly.canWrite).toBe(false);
    expect(readOnly.canMoveToFamily).toBe(false);
  });

  it("SHOULD change the status from the menu, ignore the same one AND ask before cancelling", () => {
    const { result } = setup();

    act(() => result.current.onStatusChoose(TripStatus.DONE));
    act(() => result.current.onStatusChoose(TripStatus.PLANNING));

    expect(update.value.mutate).toHaveBeenCalledTimes(1);
    expect(update.value.mutate).toHaveBeenCalledWith(
      expect.objectContaining({ status: TripStatus.DONE }),
    );

    act(() => result.current.onStatusChoose(TripStatus.CANCELLED));

    expect(result.current.confirm).toBe("cancel");

    act(() => result.current.onConfirmCancel());

    expect(update.value.mutate).toHaveBeenLastCalledWith(
      expect.objectContaining({ status: TripStatus.CANCELLED }),
    );
    expect(result.current.confirm).toBeUndefined();
  });

  it("SHOULD reopen a cancelled trip as planning", () => {
    const { result } = setup({ status: TripStatus.CANCELLED });

    expect(result.current.isReopen).toBe(true);

    act(() => result.current.onReopen());

    expect(update.value.mutate).toHaveBeenCalledWith(
      expect.objectContaining({ status: TripStatus.PLANNING }),
    );
  });

  it("SHOULD delete after the confirmation AND go back to the list", () => {
    const { result } = setup();

    act(() => result.current.onDeleteRequest());
    expect(result.current.confirm).toBe("delete");

    act(() => result.current.onConfirmDelete());
    expect(remove.value.mutate).toHaveBeenCalledWith("trip-1");

    remove.withStatus("success");
    setup();

    expect(invalidateTravel).toHaveBeenCalled();
    expect(router.replace).toHaveBeenCalledWith("/travel");
  });

  it("SHOULD close the confirmation without acting", () => {
    const { result } = setup();

    act(() => result.current.onCancelRequest());
    expect(result.current.confirm).toBe("cancel");
    act(() => result.current.onConfirmClose());

    expect(result.current.confirm).toBeUndefined();
    expect(update.value.mutate).not.toHaveBeenCalled();
  });

  it("SHOULD invalidate the travel data after a status change", () => {
    update.withStatus("success");
    setup();

    expect(invalidateTravel).toHaveBeenCalled();
  });

  it("SHOULD open the form to edit, manage the travelers or move a personal trip to a family", () => {
    const { result } = setup({ owner: { id: "u-1", type: "USER" as never } });

    result.current.onEdit();
    result.current.onManageTravelers();
    result.current.onMoveToFamily();

    expect(result.current.canMoveToFamily).toBe(true);
    expect(modalNavigation.openModal).toHaveBeenNthCalledWith(
      1,
      "travel_trip_form",
      { id: "trip-1" },
    );
    expect(modalNavigation.openModal).toHaveBeenNthCalledWith(
      2,
      "travel_trip_form",
      {
        focus: "travelers",
        id: "trip-1",
      },
    );
    expect(modalNavigation.openModal).toHaveBeenNthCalledWith(
      3,
      "travel_trip_form",
      {
        focus: "owner",
        id: "trip-1",
      },
    );
  });

  it("SHOULD not offer the move for a family trip AND open and close the menus", () => {
    const { result } = setup();

    expect(result.current.canMoveToFamily).toBe(false);

    act(() => result.current.onStatusOpen());
    act(() => result.current.onMoreOpen());
    expect(result.current.statusOpen).toBe(true);
    expect(result.current.moreOpen).toBe(true);

    act(() => result.current.onStatusClose());
    act(() => result.current.onMoreClose());
    expect(result.current.statusOpen).toBe(false);
    expect(result.current.moreOpen).toBe(false);
  });

  it("SHOULD go back to the list AND retry a failed load", async () => {
    const { result } = setup();

    result.current.onBack();
    await result.current.onRetry();

    expect(router.replace).toHaveBeenCalledWith("/travel");
    expect(trip.value.refetch).toHaveBeenCalled();
  });

  it("SHOULD report the loading AND error states of the load", () => {
    trip.reset().withIsFetching(true);
    jest.mocked(useQuery).mockImplementation((() => trip.build()) as never);

    expect(
      renderHook(() => useTripDetailViewModel()).result.current.isLoading,
    ).toBe(true);

    trip.reset().withError();

    expect(
      renderHook(() => useTripDetailViewModel()).result.current.errorKey,
    ).toBe("travel.detail.error");
  });

  it("SHOULD fetch the trip with the day of the caller AND do nothing without a loaded trip", () => {
    trip.reset();
    jest.mocked(useQuery).mockImplementation((() => trip.build()) as never);

    const { result } = renderHook(() => useTripDetailViewModel());

    act(() => result.current.onStatusChoose(TripStatus.DONE));
    act(() => result.current.onBannerAccept());
    act(() => result.current.onBannerDismiss());
    act(() => result.current.onConfirmCancel());
    act(() => result.current.onConfirmDelete());
    act(() => result.current.onReopen());
    act(() => result.current.onConfirmBackToIdea());
    act(() => result.current.onHideIdeaReference());
    act(() => result.current.onTravelModeToggle(true));

    expect(update.value.mutate).not.toHaveBeenCalled();
    expect(remove.value.mutate).not.toHaveBeenCalled();
    expect(dismissIdeaReference).not.toHaveBeenCalled();
    expect(setMode.value.mutate).not.toHaveBeenCalled();
    expect(result.current.model).toBeUndefined();
  });

  it("SHOULD show the travel mode switch only for a traveler of a trip in progress (spec 145 FR 8)", () => {
    const { result } = setup({
      travelMode: { available: true, enabled: true },
    });

    expect(result.current.travelMode).toEqual({ enabled: true, visible: true });

    const hidden = setup({ travelMode: { available: false, enabled: false } });

    expect(hidden.result.current.travelMode.visible).toBe(false);

    const archived = setup({
      readOnly: true,
      travelMode: { available: true, enabled: true },
    });

    expect(archived.result.current.travelMode.visible).toBe(false);
  });

  it("SHOULD turn the mode of the caller off and on AND refresh the travel data (spec 145 FR 2)", () => {
    const { rerender, result } = setup({
      travelMode: { available: true, enabled: true },
    });

    act(() => result.current.onTravelModeToggle(false));

    expect(setMode.value.mutate).toHaveBeenCalledWith({
      enabled: false,
      id: "trip-1",
    });

    setMode.reset().withStatus("success");
    rerender({});

    expect(invalidateTravel).toHaveBeenCalled();
  });

  it("SHOULD say the travel mode is on after accepting Mark as In progress (spec 145 FR 3)", () => {
    const { rerender, result } = setup({
      suggestedStatus: TripStatus.IN_PROGRESS,
    });

    act(() => result.current.onBannerAccept());

    expect(result.current.modeToastOpen).toBe(false);

    update.reset().withStatus("success");
    rerender({});

    expect(result.current.modeToastOpen).toBe(true);

    act(() => result.current.onModeToastHide());

    expect(result.current.modeToastOpen).toBe(false);
  });
});

describe("spec 148", () => {
  it("SHOULD start filtered by the day OR the phase the report sent", () => {
    jest
      .mocked(useLocalSearchParams)
      .mockReturnValue({ date: "2027-04-13", id: "trip-1", phase: "BEFORE" });

    const { result } = setup();

    expect(result.current.dateFilter).toBe("2027-04-13");
    expect(result.current.phaseFilter).toBe("BEFORE");

    act(() => result.current.onPhaseFilterChange(undefined));

    expect(result.current.phaseFilter).toBeUndefined();
  });

  it("SHOULD ignore an unknown phase AND open the report of the trip", () => {
    jest
      .mocked(useLocalSearchParams)
      .mockReturnValue({ id: "trip-1", phase: "NOPE" });

    const { result } = setup();

    expect(result.current.phaseFilter).toBeUndefined();

    act(() => result.current.onReport());

    expect(router.replace).toHaveBeenCalledWith({
      params: { id: "trip-1" },
      pathname: "/travel/trip/[id]/report",
    });
  });
});

describe("useTripDetailViewModel calendar (spec 153 FR 17)", () => {
  it("SHOULD open the calendar dialog AND close the menu", () => {
    const { result } = setup();

    act(() => result.current.onMoreOpen());
    act(() => result.current.onCalendar());

    expect(modalNavigation.openModal).toHaveBeenCalledWith("travel_calendar", {
      tripId: "trip-1",
    });
    expect(result.current.moreOpen).toBe(false);
  });

  it("SHOULD tell whether the user has a link", () => {
    const calendar = new UseQueryFixture<unknown>().withData({
      eventCount: 1,
      feed: { id: "f1" },
      subscribeTargets: { google: false },
    });

    trip.reset().withData(tripFixture());
    jest
      .mocked(useQuery)
      .mockImplementation((({ cacheKey }: { cacheKey: string[] }) =>
        cacheKey[1] === "calendar" ? calendar.build() : trip.build()) as never);

    expect(
      renderHook(() => useTripDetailViewModel()).result.current.calendarActive,
    ).toBe(true);
  });

  it("SHOULD show the notices bell to a member traveler who can write AND open the modal (spec 157)", () => {
    const { result } = setup();

    expect(result.current.noticesVisible).toBe(true);

    act(() => result.current.onNotices());

    expect(modalNavigation.openModal).toHaveBeenCalledWith("travel_notices", {
      tripId: "trip-1",
    });
  });

  it("SHOULD hide the bell WHEN the user is not a member traveler or the family is archived", () => {
    jest
      .mocked(useUser)
      .mockReturnValue({ data: { profile: { id: "someone-else" } } } as never);

    expect(setup().result.current.noticesVisible).toBe(false);

    jest
      .mocked(useUser)
      .mockReturnValue({ data: { profile: { id: "u-1" } } } as never);

    expect(setup({ readOnly: true }).result.current.noticesVisible).toBe(false);
  });

  it("SHOULD open the expense form of a notice once (spec 157 FR 22)", () => {
    jest
      .mocked(useLocalSearchParams)
      .mockReturnValue({ add: "expense", id: "trip-1" });

    const { rerender } = setup();

    rerender({});

    const calls = modalNavigation.openModal.mock.calls.filter(
      ([name]) => name === "add_new_transaction",
    );

    expect(calls).toHaveLength(1);
    expect(calls[0][1]).toMatchObject({ tripId: "trip-1" });
  });

  it("SHOULD omit the trip currency in the notice expense form WHEN the trip has none", () => {
    jest
      .mocked(useLocalSearchParams)
      .mockReturnValue({ add: "expense", id: "trip-1" });
    setup({ currency: undefined });

    const calls = modalNavigation.openModal.mock.calls.filter(
      ([name]) => name === "add_new_transaction",
    );

    expect(calls).toHaveLength(1);
    expect(calls[0][1]).not.toHaveProperty("tripCurrency");
  });

  it("SHOULD open the closing screen when a trip completes WITH a closing available", () => {
    const done = setup({
      closingAvailable: true,
      suggestedStatus: TripStatus.DONE,
    });

    act(() => done.result.current.onStatusChoose(TripStatus.DONE));
    expect(router.push).toHaveBeenCalledWith("/travel/trip/trip-1/closing");

    act(() => done.result.current.onBannerAccept());
    expect(router.push).toHaveBeenCalledTimes(2);
    expect(update.value.mutate).not.toHaveBeenCalled();
  });
});

describe("spec 164 idea detail, plan and back to idea", () => {
  const estimate = {
    amount: 3800000,
    mode: "TOTAL" as never,
    perDay: 253333,
    perPerson: 1900000,
    total: 3800000,
  };

  it("SHOULD open the plan modal from an idea AND hide the notices bell on it", () => {
    const { result } = setup({ status: TripStatus.IDEA });

    expect(result.current.noticesVisible).toBe(false);

    act(() => result.current.onPlanTrip());

    expect(modalNavigation.openModal).toHaveBeenCalledWith("travel_plan", {
      id: "trip-1",
    });
  });

  it("SHOULD ask before going back to an idea AND send status IDEA without dates", () => {
    const { result } = setup();

    act(() => result.current.onBackToIdeaRequest());
    expect(result.current.confirm).toBe("backToIdea");

    act(() => result.current.onConfirmBackToIdea());

    expect(result.current.confirm).toBeUndefined();
    expect(update.value.mutate).toHaveBeenCalledWith({
      id: "trip-1",
      status: TripStatus.IDEA,
      today: expect.any(String),
    });
  });

  it("SHOULD keep the blockers of the 409 TRIP_HAS_DATED_DATA until OK", () => {
    const { rerender, result } = setup();
    const blockers = [
      { count: 3, kind: "EXPENSES" as const },
      { count: 1, kind: "BUDGET" as const },
    ];

    update.reset().withError(new TripHasDatedData(blockers));
    rerender({});

    expect(result.current.blockers).toEqual(blockers);

    act(() => result.current.onBlockersClose());

    expect(update.value.reset).toHaveBeenCalled();
  });

  it("SHOULD show the From the idea reference for a planned trip with estimate or note AND hide it locally", () => {
    const shown = setup({ estimate, notes: "See the cherry blossoms" });

    expect(shown.result.current.showIdeaReference).toBe(true);

    act(() => shown.result.current.onHideIdeaReference());

    expect(dismissIdeaReference).toHaveBeenCalledWith("trip-1");
    expect(shown.result.current.showIdeaReference).toBe(false);
  });

  it("SHOULD remember the hidden reference on the device AND never show it for an idea", () => {
    jest.mocked(isIdeaReferenceDismissed).mockReturnValue(true);
    expect(setup({ estimate }).result.current.showIdeaReference).toBe(false);

    jest.mocked(isIdeaReferenceDismissed).mockReturnValue(false);
    expect(
      setup({ estimate, status: TripStatus.IDEA }).result.current
        .showIdeaReference,
    ).toBe(false);
  });
});
