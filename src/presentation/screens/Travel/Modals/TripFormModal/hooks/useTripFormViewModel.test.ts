import { router, useLocalSearchParams } from "expo-router";

import { act, renderHook } from "@tests";
import { modalNavigation } from "@tests/modalNavigation";

import { useUser } from "@application/providers/user";
import { useCases } from "@application/useCases";
import { TravelerHasShares, TripRefused } from "@domain/entities/errors";
import { FamilyMemberStatus } from "@domain/entities/familyMember/FamilyMemberEnums";
import {
  Trip,
  TripEstimateMode,
  TripStatus,
} from "@domain/entities/travel/TripEntities";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import UseMutationFixture from "@infrastructure/fetcher/mocks/useMutation.fixture";
import UseQueryFixture from "@infrastructure/fetcher/mocks/useQuery.fixture";
import useOwners from "@presentation/hooks/useOwners";
import invalidateTravel from "@screens/Travel/hooks/invalidateTravel";

import {
  itinerarySummaryFixture,
  owners,
  tripFixture,
} from "../../../mocks/fixtures";
import useTripFormViewModel from "./useTripFormViewModel";

jest.mock("expo-router", () => ({
  router: { push: jest.fn() },
  useLocalSearchParams: jest.fn(),
}));
jest.mock("@infrastructure/fetcher");
jest.mock("@application/providers/user");
jest.mock("@presentation/hooks/useOwners");
jest.mock("@screens/Travel/hooks/invalidateTravel");
jest.mock("@presentation/i18n", () => ({
  useTranslationLocale: () => ({ getLocale: () => ({ languageTag: "en-US" }) }),
}));
jest.mock("@application/useCases", () => ({
  useCases: {
    createTripUseCase: { execute: jest.fn(), uniqueName: "create" },
    getBudgetMovePreviewUseCase: { execute: jest.fn(), uniqueName: "preview" },
    getFamilyMembersUseCase: { execute: jest.fn(), uniqueName: "members" },
    getItinerarySummaryUseCase: { execute: jest.fn(), uniqueName: "itinerary" },
    getTripGuestSuggestionsUseCase: {
      execute: jest.fn(),
      uniqueName: "guests",
    },
    getTripUseCase: { execute: jest.fn(), uniqueName: "get" },
    updateTripUseCase: { execute: jest.fn(), uniqueName: "update" },
  },
}));

const existing = new UseQueryFixture<Trip>();
const members = new UseQueryFixture<unknown[]>();
const guests = new UseQueryFixture<string[]>();
const create = new UseMutationFixture<unknown, unknown>();
const update = new UseMutationFixture<unknown, unknown>();

function member(
  userId: string,
  name: string,
  status = FamilyMemberStatus.JOINED,
) {
  return { email: `${name}@example.com`, name, status, userId };
}

function setup(params: Record<string, string> = {}) {
  jest.mocked(useLocalSearchParams).mockReturnValue(params);

  return renderHook(() => useTripFormViewModel());
}

beforeEach(() => {
  jest.clearAllMocks();
  existing.reset();
  members
    .reset()
    .withData([
      member("u-1", "Ana"),
      member("u-2", "Pedro"),
      member("u-3", "Pending", FamilyMemberStatus.PENDING),
    ]);
  guests.reset().withData([]);
  create.reset();
  update.reset();
  jest
    .mocked(useUser)
    .mockReturnValue({ data: { profile: { id: "u-1" } } } as never);
  jest.mocked(useOwners).mockReturnValue({ data: owners } as never);
  jest.mocked(useQuery).mockImplementation(((props: { cacheKey: string[] }) => {
    if (props.cacheKey[0] === "members") {
      return members.build();
    }

    return props.cacheKey[0] === "travel" && props.cacheKey[1] === "guests"
      ? guests.build()
      : existing.build();
  }) as never);
  jest
    .mocked(useMutation)
    .mockImplementation(((props: { cacheKey: string[] }) =>
      props.cacheKey[0] === "create"
        ? create.build()
        : update.build()) as never);
});

function fill(result: { current: ReturnType<typeof useTripFormViewModel> }) {
  act(() => result.current.onNameChange("  Portugal  "));
  act(() => result.current.onStartChange(new Date(2027, 3, 12, 12)));
  act(() => result.current.onToggleAdding());
  act(() =>
    result.current.onDraftChange({ countryCode: "PT", name: " Lisbon " }),
  );
  act(() => result.current.onAddDestination());
}

describe("creating a trip", () => {
  it("SHOULD start with its creator as the only traveler AND offer personal or the families", () => {
    const { result } = setup();

    expect(result.current.isEditing).toBe(false);
    expect(result.current.memberChips).toEqual([
      { label: "", selected: true, userId: "u-1" },
    ]);
    expect(result.current.showOwner).toBe(true);
    expect(result.current.ownerOptions.map((owner) => owner.id)).toEqual([
      "u-1",
      "f-1",
    ]);
    expect(result.current.valid).toBe(false);
    expect(result.current.coverColor).toBe("#4F5BD5");
    expect(result.current.icon).toBe("airplane");
  });

  it("SHOULD set the return to the departure when it is empty or earlier", () => {
    const { result } = setup();

    act(() => result.current.onStartChange(new Date(2027, 3, 12, 12)));
    expect(result.current.endDate).toBe("2027-04-12");

    act(() => result.current.onEndChange(new Date(2027, 3, 26, 12)));
    act(() => result.current.onStartChange(new Date(2027, 3, 20, 12)));
    expect(result.current.endDate).toBe("2027-04-26");

    act(() => result.current.onStartChange(new Date(2027, 4, 1, 12)));
    expect(result.current.endDate).toBe("2027-05-01");

    act(() => result.current.onStartChange(undefined));
    act(() => result.current.onEndChange(undefined));
    expect(result.current.startDate).toBe("2027-05-01");
  });

  it("SHOULD suggest the currency of the country only while empty, never overwriting a choice", () => {
    const { result } = setup();

    act(() => result.current.onToggleAdding());
    act(() =>
      result.current.onDraftChange({ countryCode: "PT", name: "Lisbon" }),
    );
    act(() => result.current.onAddDestination());

    expect(result.current.currency).toBe("EUR");
    expect(result.current.currencyHint).toEqual({ country: "Portugal" });

    act(() => result.current.onToggleAdding());
    act(() =>
      result.current.onDraftChange({ countryCode: "US", name: "Miami" }),
    );
    act(() => result.current.onAddDestination());

    expect(result.current.currency).toBe("EUR");

    act(() => result.current.onCurrencyChange("USD"));
    expect(result.current.currency).toBe("USD");
    expect(result.current.currencyHint).toBeUndefined();

    act(() => result.current.onCurrencyChange(""));
    expect(result.current.currency).toBeNull();
  });

  it("SHOULD keep the country of the last destination as the default of the next one, AND let it change", () => {
    const { result } = setup();

    act(() => result.current.onToggleAdding());
    act(() =>
      result.current.onDraftChange({ countryCode: "PT", name: "Lisbon" }),
    );
    act(() => result.current.onAddDestination());

    expect(result.current.draft).toEqual({ countryCode: "PT", name: "" });

    act(() => result.current.onToggleAdding());
    act(() => result.current.onDraftChange({ name: "Porto" }));
    act(() => result.current.onAddDestination());

    expect(result.current.destinations.map((item) => item.countryCode)).toEqual(
      ["PT", "PT"],
    );

    act(() => result.current.onToggleAdding());
    act(() => result.current.onDraftChange({ countryCode: "US" }));

    expect(result.current.draft.countryCode).toBe("US");
  });

  it("SHOULD suggest nothing for a country without a supported currency", () => {
    const { result } = setup();

    act(() => result.current.onToggleAdding());
    act(() =>
      result.current.onDraftChange({ countryCode: "BO", name: "La Paz" }),
    );
    act(() => result.current.onAddDestination());

    expect(result.current.currency).toBeNull();
    expect(result.current.currencyHint).toBeUndefined();
  });

  it("SHOULD keep a cleared currency when a country is added afterwards", () => {
    const { result } = setup();

    act(() => result.current.onCurrencyChange(""));
    act(() => result.current.onToggleAdding());
    act(() =>
      result.current.onDraftChange({ countryCode: "PT", name: "Lisbon" }),
    );
    act(() => result.current.onAddDestination());

    expect(result.current.currency).toBeNull();
  });

  it("SHOULD ignore an incomplete destination, move, remove AND list the destinations in order", () => {
    const { result } = setup();

    act(() => result.current.onAddDestination());
    expect(result.current.destinations).toEqual([]);

    for (const [name, countryCode] of [
      ["Lisbon", "PT"],
      ["Porto", "PT"],
    ]) {
      act(() => result.current.onToggleAdding());
      act(() => result.current.onDraftChange({ countryCode, name }));
      act(() => result.current.onAddDestination());
    }

    act(() => result.current.onDestinationMove(1, -1));
    expect(result.current.destinations.map((item) => item.name)).toEqual([
      "Porto",
      "Lisbon",
    ]);

    act(() => result.current.onDestinationRemove(0));
    expect(result.current.destinations.map((item) => item.name)).toEqual([
      "Lisbon",
    ]);
  });

  it("SHOULD add a guest once, by any case or accent, AND remove it", () => {
    const { result } = setup();

    act(() => result.current.onGuestTextChange("João"));
    act(() => result.current.onAddGuest());
    act(() => result.current.onGuestTextChange("joao"));
    act(() => result.current.onAddGuest());
    act(() => result.current.onAddGuest("Maria"));

    expect(result.current.guests).toEqual(["João", "Maria"]);
    expect(result.current.guestText).toBe("");

    act(() => result.current.onGuestRemove("João"));
    expect(result.current.guests).toEqual(["Maria"]);
  });

  it("SHOULD offer the guest names used before that are not on the trip yet", () => {
    guests.withData(["João", "Marta"]);
    const { result } = setup();

    act(() => result.current.onGuestTextChange("m"));
    act(() => result.current.onAddGuest("João"));

    expect(result.current.guestSuggestions).toEqual(["Marta"]);
  });

  it("SHOULD list the joined members of the family as traveler chips AND toggle them", () => {
    const { result } = setup();

    act(() => result.current.onOwnerChange("f-1"));

    expect(
      result.current.memberChips.map((chip) => [
        chip.userId,
        chip.label,
        chip.selected,
      ]),
    ).toEqual([
      ["u-1", "", true],
      ["u-2", "Pedro", false],
    ]);

    act(() => result.current.onMemberToggle("u-2"));
    expect(result.current.memberChips[1].selected).toBe(true);

    act(() => result.current.onMemberToggle("u-2"));
    expect(result.current.memberChips[1].selected).toBe(false);

    act(() => result.current.onOwnerChange("u-1"));
    expect(result.current.memberChips).toHaveLength(1);
  });

  it("SHOULD not save an invalid form, showing what is missing", () => {
    const { result } = setup();

    act(() => result.current.onSave());

    expect(create.value.mutate).not.toHaveBeenCalled();
    expect(result.current.triedSave).toBe(true);
    expect(result.current.errors).toMatchObject({
      destinations: true,
      name: true,
      start: true,
    });
  });

  it("SHOULD refuse a return before the departure AND a trip without travelers", () => {
    const { result } = setup();

    fill(result);
    act(() => result.current.onEndChange(new Date(2027, 3, 1, 12)));
    expect(result.current.errors.end).toBe(true);

    act(() => result.current.onEndChange(new Date(2027, 3, 20, 12)));
    act(() => result.current.onMemberToggle("u-1"));
    expect(result.current.errors.travelers).toBe(true);
    expect(result.current.valid).toBe(false);
  });

  it("SHOULD create the trip with the normalized fields, the cover AND the travelers, then close", () => {
    const { result } = setup();

    fill(result);
    act(() => result.current.onColorChange("#112233"));
    act(() => result.current.onIconSelect("bag-suitcase"));
    act(() => result.current.onGuestTextChange("João"));
    act(() => result.current.onAddGuest());
    act(() => result.current.onSave());

    expect(create.value.mutate).toHaveBeenCalledWith({
      color: "#112233",
      currency: "EUR",
      destinations: [{ countryCode: "PT", name: "Lisbon" }],
      endDate: "2027-04-12",
      icon: "bag-suitcase",
      name: "Portugal",
      ownerId: "u-1",
      ownerType: "USER",
      startDate: "2027-04-12",
      today: expect.any(String),
      travelers: [
        { kind: "MEMBER", userId: "u-1" },
        { kind: "GUEST", name: "João" },
      ],
    });

    create.withStatus("success");
    setup();

    expect(invalidateTravel).toHaveBeenCalled();
    expect(modalNavigation.closeModal).toHaveBeenCalled();
  });

  it("SHOULD create a family trip for the family owner", () => {
    const { result } = setup();

    fill(result);
    act(() => result.current.onOwnerChange("f-1"));
    act(() => result.current.onSave());

    expect(create.value.mutate).toHaveBeenCalledWith(
      expect.objectContaining({ ownerId: "f-1", ownerType: "FAMILY" }),
    );
  });

  it("SHOULD not save twice while saving", () => {
    create.withIsFetching(true);
    const { result } = setup();

    fill(result);
    act(() => result.current.onSave());

    expect(create.value.mutate).not.toHaveBeenCalled();
    expect(result.current.isSaving).toBe(true);
  });

  it("SHOULD translate the refusal of the API AND fall back to a generic message", () => {
    create.withError(new TripRefused("TRIP_DATES_INVALID") as never);
    expect(setup().result.current.failureKey).toBe(
      "travel.errors.TRIP_DATES_INVALID",
    );

    create.reset().withError();
    expect(setup().result.current.failureKey).toBe("travel.errors.generic");
  });

  it("SHOULD ask to redistribute WHEN the removed travelers are in the split (spec 159 FR 27)", () => {
    const usage = [
      {
        id: "tr-2",
        name: "João",
        paidCount: 1,
        settlementCount: 0,
        shareCount: 3,
      },
    ];

    create.withError(new TravelerHasShares(usage) as never);

    const { result } = setup();

    expect(result.current.sharesConflict).toEqual(usage);
    expect(result.current.failureKey).toBeUndefined();

    fill(result);
    act(() => result.current.onSharesConfirm());

    expect(create.value.mutate).toHaveBeenCalledWith(
      expect.objectContaining({ redistributeShares: true }),
    );

    act(() => result.current.onSharesCancel());

    expect(create.value.reset).toHaveBeenCalledTimes(1);
  });

  it("SHOULD block the removal of a traveler on a settlement AND open the settlements (spec 160 FR 28)", () => {
    const usage = [
      {
        id: "tr-2",
        name: "Bia",
        paidCount: 0,
        settlementCount: 2,
        shareCount: 0,
      },
    ];

    update.withError(new TravelerHasShares(usage) as never);

    const { result } = setup({ id: "trip-1" });

    expect(result.current.settlementBlocked).toBe(true);

    act(() => result.current.onSettlementsOpen());

    expect(update.value.reset).toHaveBeenCalledTimes(1);
    expect(modalNavigation.closeModal).toHaveBeenCalledTimes(1);
    expect(router.push).toHaveBeenCalledWith({
      params: { id: "trip-1", tab: "settlements" },
      pathname: "/travel/trip/[id]/split",
    });
  });

  it("SHOULD not block WHEN no removed traveler is on a settlement", () => {
    expect(setup().result.current.settlementBlocked).toBe(false);
  });

  it("SHOULD open, select in AND close the icon picker AND the destination form", () => {
    const { result } = setup();

    act(() => result.current.onIconOpen());
    expect(result.current.iconOpen).toBe(true);
    act(() => result.current.onIconClose());
    expect(result.current.iconOpen).toBe(false);
    act(() => result.current.onToggleAdding());
    expect(result.current.adding).toBe(true);

    result.current.onClose();
    expect(modalNavigation.closeModal).toHaveBeenCalled();
  });
});

describe("editing a trip", () => {
  function edit(overrides: Partial<Trip> = {}) {
    existing.withData(tripFixture(overrides));

    return setup({ focus: "travelers", id: "trip-1" });
  }

  it("SHOULD start from the stored trip, once", () => {
    const { result } = edit();

    expect(result.current.isEditing).toBe(true);
    expect(result.current.name).toBe("Portugal trip");
    expect(result.current.startDate).toBe("2027-04-12");
    expect(result.current.endDate).toBe("2027-04-26");
    expect(result.current.destinations.map((item) => item.name)).toEqual([
      "Lisbon",
      "Porto",
    ]);
    expect(result.current.currency).toBe("EUR");
    expect(result.current.guests).toEqual(["João"]);
    expect(result.current.focus).toBe("travelers");
    expect(result.current.valid).toBe(true);
    expect(result.current.showOwner).toBe(false);
  });

  it("SHOULD keep the weather city of each destination AND open the chooser for one (spec 158)", () => {
    const { result } = edit({
      destinations: [
        {
          countryCode: "PT",
          geoLabel: "Lisboa, Lisboa, Portugal",
          geoStatus: "RESOLVED",
          id: "d-1",
          name: "Lisbon",
        },
      ],
    });

    expect(result.current.destinations[0]).toMatchObject({
      geoLabel: "Lisboa, Lisboa, Portugal",
      geoStatus: "RESOLVED",
    });

    act(() => result.current.onChangeCity("d-1"));

    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "travel_destination_city",
      { destinationId: "d-1", tripId: "trip-1" },
    );
  });

  it("SHOULD update the trip without moving it when the owner stays", () => {
    const { result } = edit();

    act(() => result.current.onNameChange("Renamed"));
    act(() => result.current.onSave());

    expect(update.value.mutate).toHaveBeenCalledWith(
      expect.objectContaining({
        name: "Renamed",
        ownerId: "f-1",
        ownerType: "FAMILY",
      }),
    );
    expect(create.value.mutate).not.toHaveBeenCalled();
  });

  it("SHOULD offer the move to a family for a personal trip AND send the new owner", async () => {
    const { result } = edit({
      currency: undefined,
      owner: { id: "u-1", type: "USER" as never },
    });

    expect(result.current.showOwner).toBe(true);
    expect(result.current.currency).toBeNull();

    act(() => result.current.onToggleAdding());
    act(() =>
      result.current.onDraftChange({ countryCode: "PT", name: "Lisbon" }),
    );
    act(() => result.current.onAddDestination());
    expect(result.current.currency).toBe("EUR");

    act(() => result.current.onOwnerChange("f-1"));
    act(() => result.current.onSave());

    expect(update.value.mutate).toHaveBeenCalledWith(
      expect.objectContaining({ ownerId: "f-1", ownerType: "FAMILY" }),
    );

    const { useCases } = jest.requireMock("@application/useCases");
    const fetch = jest.mocked(useMutation).mock.calls.at(-1)?.[0].fetch as (
      p: unknown,
    ) => Promise<unknown>;

    await fetch({ ownerId: "f-1", ownerType: "FAMILY" });
    await fetch({ ownerId: "u-1", ownerType: "USER" });

    expect(useCases.updateTripUseCase.execute).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({
        id: "trip-1",
        ownerId: "f-1",
        ownerType: "FAMILY",
      }),
    );
    expect(useCases.updateTripUseCase.execute).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({ ownerId: undefined, ownerType: undefined }),
    );
  });

  it("SHOULD show the loading AND not found states of the stored trip", () => {
    existing.reset().withIsFetching(true);
    expect(setup({ id: "trip-1" }).result.current.isLoading).toBe(true);

    existing.reset().withError();
    expect(setup({ id: "trip-1" }).result.current.isNotFound).toBe(true);
  });

  it("SHOULD create through the create use case when not editing", async () => {
    setup();
    const { useCases } = jest.requireMock("@application/useCases");
    const fetch = jest.mocked(useMutation).mock.calls.at(-1)?.[0].fetch as (
      p: unknown,
    ) => Promise<unknown>;

    await fetch({ name: "x" });

    expect(useCases.createTripUseCase.execute).toHaveBeenCalledWith({
      name: "x",
    });
  });

  it("SHOULD fetch the stored trip AND the guest suggestions through the use cases", async () => {
    guests.withData(["Marta"]);
    edit();
    const { useCases } = jest.requireMock("@application/useCases");
    const calls = jest.mocked(useQuery).mock.calls.map((call) => call[0]);

    for (const call of calls) {
      await call.fetch();
    }

    expect(useCases.getTripUseCase.execute).toHaveBeenCalledWith({
      id: "trip-1",
      today: expect.any(String),
    });
    expect(useCases.getFamilyMembersUseCase.execute).toHaveBeenCalledWith(
      "f-1",
    );
    expect(
      useCases.getTripGuestSuggestionsUseCase.execute,
    ).toHaveBeenCalledWith({
      ownerId: "f-1",
      q: "",
    });
  });

  it("SHOULD count the budget lines a move to the family removes (spec 146)", async () => {
    edit();
    const { useCases } = jest.requireMock("@application/useCases");
    const preview = jest
      .mocked(useQuery)
      .mock.calls.map((call) => call[0])
      .find((call) => call.cacheKey.includes("movePreview"));

    await preview?.fetch();

    expect(preview?.enabled).toBe(false);
    expect(useCases.getBudgetMovePreviewUseCase.execute).toHaveBeenCalledWith({
      familyId: expect.any(String),
      id: "trip-1",
    });
  });

  describe("the itinerary when the dates change (spec 150 FR 22)", () => {
    const summary = jest.mocked(useCases.getItinerarySummaryUseCase.execute);

    async function saveWithDates(start: Date, end: Date) {
      const view = edit();

      act(() => view.result.current.onStartChange(start));
      act(() => view.result.current.onEndChange(end));
      await act(async () => view.result.current.onSave());

      return view;
    }

    it("SHOULD save at once when the dates did not move", () => {
      const { result } = edit();

      act(() => result.current.onSave());

      expect(summary).not.toHaveBeenCalled();
      expect(update.value.mutate).toHaveBeenCalledTimes(1);
    });

    it("SHOULD ask to move the itinerary together when the length is kept AND send the flag", async () => {
      summary.mockResolvedValue(itinerarySummaryFixture());

      const { result } = await saveWithDates(
        new Date(2027, 3, 14, 12),
        new Date(2027, 3, 28, 12),
      );

      expect(update.value.mutate).not.toHaveBeenCalled();
      expect(result.current.plan).toEqual({
        items: 4,
        keepOutside: 4,
        kind: "shift",
      });

      act(() => result.current.onPlanConfirm());
      expect(update.value.mutate).toHaveBeenCalledWith(
        expect.objectContaining({ shiftItinerary: true }),
      );
      expect(result.current.plan.kind).toBe("none");
    });

    it("SHOULD keep the item dates when the owner chooses so", async () => {
      summary.mockResolvedValue(itinerarySummaryFixture());

      const { result } = await saveWithDates(
        new Date(2027, 3, 14, 12),
        new Date(2027, 3, 28, 12),
      );

      act(() => result.current.onShiftChoice("keep"));
      act(() => result.current.onPlanConfirm());
      expect(
        jest.mocked(update.value.mutate).mock.calls[0][0],
      ).not.toHaveProperty("shiftItinerary");
    });

    it("SHOULD warn about the days that left the trip, AND cancel", async () => {
      summary.mockResolvedValue(
        itinerarySummaryFixture({
          dayCounts: { "2027-04-22": 2, "2027-04-24": 1 },
        }),
      );

      const { result } = await saveWithDates(
        new Date(2027, 3, 12, 12),
        new Date(2027, 3, 20, 12),
      );

      expect(result.current.plan).toEqual({
        days: 2,
        items: 3,
        kind: "shrink",
      });
      act(() => result.current.onPlanCancel());
      expect(result.current.plan.kind).toBe("none");
      expect(update.value.mutate).not.toHaveBeenCalled();
    });

    it("SHOULD save without asking when the itinerary has nothing to move", async () => {
      summary.mockResolvedValue(itinerarySummaryFixture({ dayCounts: {} }));

      await saveWithDates(new Date(2027, 3, 14, 12), new Date(2027, 3, 28, 12));

      expect(update.value.mutate).toHaveBeenCalledTimes(1);
    });

    it("SHOULD save without the flag when the itinerary could not be read", async () => {
      summary.mockRejectedValue(new Error("down"));

      await saveWithDates(new Date(2027, 3, 14, 12), new Date(2027, 3, 28, 12));

      expect(update.value.mutate).toHaveBeenCalledTimes(1);
      expect(
        jest.mocked(update.value.mutate).mock.calls[0][0],
      ).not.toHaveProperty("shiftItinerary");
    });
  });
});

describe("trip ideas (spec 164 FR 5–8, 13)", () => {
  function newIdea() {
    return setup({ mode: "idea" });
  }

  function fillIdea(result: ReturnType<typeof newIdea>["result"]) {
    act(() => result.current.onNameChange("  Japan in spring  "));
    act(() => result.current.onToggleAdding());
    act(() =>
      result.current.onDraftChange({ countryCode: "PT", name: " Lisbon " }),
    );
    act(() => result.current.onAddDestination());
    act(() => result.current.onWhenYearChange("2028"));
    act(() => result.current.onWhenMonthChange("4"));
    act(() => result.current.onDurationChange("15"));
    act(() => result.current.onEstimateAmountChange(3800000));
    act(() => result.current.onNotesChange("  See the cherry blossoms  "));
  }

  it("SHOULD start in idea mode from the route AND hide the choice only when editing an idea", () => {
    const { result } = newIdea();

    expect(result.current.mode).toBe("idea");
    expect(result.current.isIdea).toBe(true);
    expect(result.current.showModeChoice).toBe(true);
    expect(result.current.startDate).toBeUndefined();

    existing.withData(
      tripFixture({
        endDate: undefined,
        estimate: null,
        idea: {
          durationDays: 10,
          placeCount: 2,
          whenMonth: 4,
          whenYear: 2028,
        },
        startDate: undefined,
        status: TripStatus.IDEA,
      }),
    );
    const editing = setup({ id: "trip-1" });

    expect(editing.result.current.mode).toBe("idea");
    expect(editing.result.current.isIdea).toBe(true);
    expect(editing.result.current.showModeChoice).toBe(false);
  });

  it("SHOULD create an idea with status IDEA, when, duration, estimate AND note without dates", () => {
    const { result } = newIdea();

    fillIdea(result);
    act(() => result.current.onSave());

    expect(create.value.mutate).toHaveBeenCalledWith({
      color: "#4F5BD5",
      currency: "EUR",
      destinations: [{ countryCode: "PT", name: "Lisbon" }],
      durationDays: 15,
      estimate: { amount: 3800000, mode: TripEstimateMode.TOTAL },
      icon: "airplane",
      name: "Japan in spring",
      notes: "See the cherry blossoms",
      ownerId: "u-1",
      ownerType: "USER",
      status: TripStatus.IDEA,
      today: expect.any(String),
      travelers: [{ kind: "MEMBER", userId: "u-1" }],
      whenMonth: 4,
      whenYear: 2028,
    });
    expect(
      jest.mocked(create.value.mutate).mock.calls[0][0],
    ).not.toHaveProperty("startDate");
    expect(
      jest.mocked(create.value.mutate).mock.calls[0][0],
    ).not.toHaveProperty("endDate");
  });

  it("SHOULD validate the when, the duration, the estimate AND the note before saving", () => {
    const { result } = newIdea();

    fillIdea(result);
    act(() => result.current.onWhenYearChange(""));
    act(() => result.current.onWhenMonthChange("4"));
    act(() => result.current.onDurationChange("400"));
    act(() => result.current.onEstimateAmountChange(10_000_000_001));
    act(() => result.current.onNotesChange("x".repeat(1001)));
    act(() => result.current.onSave());

    expect(create.value.mutate).not.toHaveBeenCalled();
    expect(result.current.errors).toMatchObject({
      duration: true,
      estimate: true,
      notes: true,
      when: true,
    });
    expect(result.current.valid).toBe(false);

    act(() => result.current.onWhenYearChange("2028"));
    act(() => result.current.onDurationChange("15"));
    act(() => result.current.onEstimateAmountChange(100));
    act(() => result.current.onNotesChange("short"));
    expect(result.current.valid).toBe(true);
  });

  it("SHOULD ignore the date errors in idea mode AND allow empty idea fields", () => {
    const { result } = newIdea();

    act(() => result.current.onNameChange("One day"));
    act(() => result.current.onToggleAdding());
    act(() =>
      result.current.onDraftChange({ countryCode: "PT", name: "Lisbon" }),
    );
    act(() => result.current.onAddDestination());

    expect(result.current.errors.start).toBe(false);
    expect(result.current.errors.end).toBe(false);
    expect(result.current.valid).toBe(true);

    act(() => result.current.onSave());

    expect(create.value.mutate).toHaveBeenCalledWith(
      expect.objectContaining({
        durationDays: null,
        estimate: null,
        notes: null,
        status: TripStatus.IDEA,
        whenMonth: null,
        whenYear: null,
      }),
    );
  });

  it("SHOULD show the live derived estimate for both modes", () => {
    const { result } = newIdea();

    act(() => result.current.onGuestTextChange("João"));
    act(() => result.current.onAddGuest());
    act(() => result.current.onDurationChange("15"));
    act(() => result.current.onEstimateAmountChange(3800000));

    expect(result.current.estimateHint).toEqual({
      amountText: "R$ 38,000",
      days: 15,
      isPerPerson: false,
      perDayText: "R$ 2,533",
      perPersonText: "R$ 19,000",
      totalText: "R$ 38,000",
      travelerCount: 2,
    });

    act(() => result.current.onGuestTextChange("Maria"));
    act(() => result.current.onAddGuest());
    act(() => result.current.onEstimateModeChange(TripEstimateMode.PER_PERSON));
    act(() => result.current.onEstimateAmountChange(900000));
    act(() => result.current.onDurationChange("10"));

    expect(result.current.estimateHint).toEqual({
      amountText: "R$ 9,000",
      days: 10,
      isPerPerson: true,
      perDayText: "R$ 2,700",
      perPersonText: "R$ 9,000",
      totalText: "R$ 27,000",
      travelerCount: 3,
    });
  });

  it("SHOULD keep everything typed when switching between dates and idea", () => {
    const { result } = newIdea();

    act(() => result.current.onModeChange("dates"));
    act(() => result.current.onNameChange("Portugal"));
    act(() => result.current.onStartChange(new Date(2027, 3, 12, 12)));
    act(() => result.current.onEndChange(new Date(2027, 3, 26, 12)));
    act(() => result.current.onToggleAdding());
    act(() =>
      result.current.onDraftChange({ countryCode: "PT", name: "Lisbon" }),
    );
    act(() => result.current.onAddDestination());
    act(() => result.current.onDurationChange("15"));
    act(() => result.current.onWhenYearChange("2028"));
    act(() => result.current.onEstimateAmountChange(100000));
    act(() => result.current.onNotesChange("note"));

    act(() => result.current.onModeChange("idea"));
    expect(result.current.startDate).toBe("2027-04-12");
    expect(result.current.endDate).toBe("2027-04-26");
    expect(result.current.whenYear).toBe(2028);
    expect(result.current.durationText).toBe("15");
    expect(result.current.estimateCents).toBe(100000);
    expect(result.current.notes).toBe("note");

    act(() => result.current.onSave());
    expect(
      jest.mocked(create.value.mutate).mock.calls.at(-1)?.[0],
    ).toMatchObject({
      durationDays: 15,
      estimate: { amount: 100000, mode: TripEstimateMode.TOTAL },
      notes: "note",
      status: TripStatus.IDEA,
      whenYear: 2028,
    });
    expect(
      jest.mocked(create.value.mutate).mock.calls.at(-1)?.[0],
    ).not.toHaveProperty("startDate");

    act(() => result.current.onModeChange("dates"));
    expect(result.current.startDate).toBe("2027-04-12");
    act(() => result.current.onSave());
    expect(
      jest.mocked(create.value.mutate).mock.calls.at(-1)?.[0],
    ).toMatchObject({
      endDate: "2027-04-26",
      estimate: { amount: 100000, mode: TripEstimateMode.TOTAL },
      notes: "note",
      startDate: "2027-04-12",
    });
    expect(
      jest.mocked(create.value.mutate).mock.calls.at(-1)?.[0],
    ).not.toHaveProperty("durationDays");
    expect(
      jest.mocked(create.value.mutate).mock.calls.at(-1)?.[0],
    ).not.toHaveProperty("status");
  });

  it("SHOULD edit an idea with its when, duration, estimate AND note prefilled", () => {
    existing.withData(
      tripFixture({
        endDate: undefined,
        estimate: {
          amount: 900000,
          mode: TripEstimateMode.PER_PERSON,
          perDay: 270000,
          perPerson: 900000,
          total: 2700000,
        },
        idea: {
          durationDays: 10,
          placeCount: 2,
          whenMonth: 4,
          whenYear: 2028,
        },
        notes: "Cherry blossoms",
        startDate: undefined,
        status: TripStatus.IDEA,
      }),
    );
    const { result } = setup({ id: "trip-1" });

    expect(result.current.mode).toBe("idea");
    expect(result.current.whenYear).toBe(2028);
    expect(result.current.whenMonth).toBe(4);
    expect(result.current.durationText).toBe("10");
    expect(result.current.estimateMode).toBe(TripEstimateMode.PER_PERSON);
    expect(result.current.estimateCents).toBe(900000);
    expect(result.current.notes).toBe("Cherry blossoms");

    act(() => result.current.onSave());

    expect(update.value.mutate).toHaveBeenCalledWith(
      expect.objectContaining({
        durationDays: 10,
        estimate: { amount: 900000, mode: TripEstimateMode.PER_PERSON },
        notes: "Cherry blossoms",
        status: TripStatus.IDEA,
        whenMonth: 4,
        whenYear: 2028,
      }),
    );
    expect(
      jest.mocked(update.value.mutate).mock.calls[0][0],
    ).not.toHaveProperty("startDate");
  });

  it("SHOULD keep the estimate AND note in date mode, sending null when cleared", () => {
    existing.withData(
      tripFixture({
        estimate: {
          amount: 100000,
          mode: TripEstimateMode.TOTAL,
          perPerson: 50000,
          total: 100000,
        },
        notes: "From the idea",
      }),
    );
    const { result } = setup({ id: "trip-1" });

    expect(result.current.mode).toBe("dates");
    expect(result.current.showModeChoice).toBe(false);
    expect(result.current.estimateCents).toBe(100000);
    expect(result.current.notes).toBe("From the idea");

    act(() => result.current.onSave());
    expect(update.value.mutate).toHaveBeenCalledWith(
      expect.objectContaining({
        estimate: { amount: 100000, mode: TripEstimateMode.TOTAL },
        notes: "From the idea",
      }),
    );

    act(() => result.current.onEstimateAmountChange(0));
    act(() => result.current.onNotesChange(""));
    act(() => result.current.onSave());
    expect(
      jest.mocked(update.value.mutate).mock.calls.at(-1)?.[0],
    ).toMatchObject({
      estimate: null,
      notes: null,
    });
  });

  it("SHOULD map the idea refusal codes to the localized errors", () => {
    create.withError(new TripRefused("TRIP_ESTIMATE_INVALID") as never);

    expect(setup({ mode: "idea" }).result.current.failureKey).toBe(
      "travel.errors.TRIP_ESTIMATE_INVALID",
    );
  });
});

describe("trip form edge cases", () => {
  it("SHOULD fall back to an empty self id WHEN there is no user AND to an empty family member list", () => {
    jest.mocked(useUser).mockReturnValue({ data: undefined } as never);
    members.reset();

    const { result } = setup();

    expect(result.current.selfId).toBe("");
    expect(result.current.memberChips).toEqual([
      { label: "", selected: false, userId: "" },
    ]);
    expect(result.current.ownerId).toBe("");

    act(() => result.current.onOwnerChange("f-1"));
    expect(result.current.memberChips).toEqual([]);
  });

  it("SHOULD show the email of a family member without a name AND drop the creator when they left", () => {
    members.reset().withData([
      {
        email: "pedro@example.com",
        name: undefined,
        status: FamilyMemberStatus.JOINED,
        userId: "u-2",
      },
    ]);

    const { result } = setup();

    act(() => result.current.onMemberToggle("u-1"));
    act(() => result.current.onOwnerChange("f-1"));

    expect(result.current.memberChips).toEqual([
      {
        label: "pedro@example.com",
        selected: false,
        userId: "u-2",
      },
    ]);
  });

  it("SHOULD clear the month, switch back to TOTAL AND keep destination ids through the idea payload", () => {
    const { result } = setup({ mode: "idea" });

    act(() => result.current.onWhenYearChange("2028"));
    act(() => result.current.onWhenMonthChange("4"));
    act(() => result.current.onWhenMonthChange(""));
    expect(result.current.whenMonth).toBeNull();

    act(() => result.current.onWhenMonthChange("4"));
    act(() => result.current.onEstimateModeChange("TOTAL"));
    expect(result.current.estimateMode).toBe(TripEstimateMode.TOTAL);
    act(() => result.current.onEstimateModeChange(TripEstimateMode.PER_PERSON));
    expect(result.current.estimateMode).toBe(TripEstimateMode.PER_PERSON);

    existing.withData(
      tripFixture({
        endDate: undefined,
        estimate: null,
        idea: {
          durationDays: 5,
          placeCount: 0,
          whenMonth: 4,
          whenYear: 2028,
        },
        startDate: undefined,
        status: TripStatus.IDEA,
      }),
    );
    const editing = setup({ id: "trip-1" });

    act(() => editing.result.current.onSave());
    expect(update.value.mutate).toHaveBeenCalledWith(
      expect.objectContaining({
        destinations: [
          { countryCode: "PT", id: "d-1", name: "Lisbon" },
          { countryCode: "PT", id: "d-2", name: "Porto" },
        ],
      }),
    );
  });

  it("SHOULD keep destination ids in the dated payload AND fall back to empty old dates when planning", async () => {
    const summary = jest.mocked(useCases.getItinerarySummaryUseCase.execute);
    summary.mockResolvedValue(itinerarySummaryFixture());
    existing.withData(
      tripFixture({
        endDate: undefined,
        startDate: undefined,
      }),
    );
    const { result } = setup({ id: "trip-1" });

    act(() => result.current.onStartChange(new Date(2027, 3, 12, 12)));
    act(() => result.current.onEndChange(new Date(2027, 3, 26, 12)));
    await act(async () => result.current.onSave());

    expect(summary).toHaveBeenCalledWith({
      id: "trip-1",
      today: expect.any(String),
    });
    expect(update.value.mutate).toHaveBeenCalledWith(
      expect.objectContaining({
        destinations: [
          { countryCode: "PT", id: "d-1", name: "Lisbon" },
          { countryCode: "PT", id: "d-2", name: "Porto" },
        ],
      }),
    );
  });
});
