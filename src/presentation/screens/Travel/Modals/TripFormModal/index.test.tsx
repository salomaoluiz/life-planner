import { fireEvent, render, screen } from "@tests";

import { TripEstimateMode } from "@domain/entities/travel/TripEntities";
import { useBreakpoint } from "@presentation/theme";

import TripFormModal from "./";
import { TripFormVM, useTripFormViewModel } from "./hooks";

jest.mock("./hooks");
jest.mock("./components/TripIconPicker", () => ({
  __esModule: true,
  default: () => {
    const { Text } = jest.requireActual("react-native");

    return <Text testID="icon-picker">picker</Text>;
  },
}));

function setup(overrides: Partial<TripFormVM> = {}) {
  const vm = {
    adding: false,
    coverColor: "#4F5BD5",
    currency: null,
    currencyHint: undefined,
    destinations: [
      { countryCode: "PT", name: "Lisbon" },
      { countryCode: "PT", name: "Porto" },
    ],
    draft: { countryCode: "", name: "" },
    durationText: "",
    endDate: "2027-04-26",
    errors: {
      destinations: false,
      duration: false,
      end: false,
      estimate: false,
      name: false,
      notes: false,
      start: false,
      travelers: false,
      when: false,
    },
    estimateCents: 0,
    estimateHint: null,
    estimateMode: TripEstimateMode.TOTAL,
    extrasOpen: false,
    failureKey: undefined,
    focus: undefined,
    guests: ["João"],
    guestSuggestions: [],
    guestText: "",
    icon: "airplane",
    iconOpen: false,
    isEditing: false,
    isIdea: false,
    isLoading: false,
    isNotFound: false,
    isSaving: false,
    languageTag: "en-US",
    memberChips: [{ label: "", selected: true, userId: "u-1" }],
    mode: "dates",
    name: "Portugal",
    notes: "",
    onAddDestination: jest.fn(),
    onAddGuest: jest.fn(),
    onChangeCity: jest.fn(),
    onClose: jest.fn(),
    onColorChange: jest.fn(),
    onCurrencyChange: jest.fn(),
    onDestinationMove: jest.fn(),
    onDestinationRemove: jest.fn(),
    onDraftChange: jest.fn(),
    onDurationChange: jest.fn(),
    onEndChange: jest.fn(),
    onEstimateAmountChange: jest.fn(),
    onEstimateModeChange: jest.fn(),
    onExtrasToggle: jest.fn(),
    onGuestRemove: jest.fn(),
    onGuestTextChange: jest.fn(),
    onIconClose: jest.fn(),
    onIconOpen: jest.fn(),
    onIconSelect: jest.fn(),
    onMemberToggle: jest.fn(),
    onModeChange: jest.fn(),
    onNameChange: jest.fn(),
    onNotesChange: jest.fn(),
    onOwnerChange: jest.fn(),
    onPlanCancel: jest.fn(),
    onPlanConfirm: jest.fn(),
    onSave: jest.fn(),
    onSettlementsOpen: jest.fn(),
    onSharesCancel: jest.fn(),
    onSharesConfirm: jest.fn(),
    onShiftChoice: jest.fn(),
    onStartChange: jest.fn(),
    onToggleAdding: jest.fn(),
    onWhenMonthChange: jest.fn(),
    onWhenYearChange: jest.fn(),
    ownerId: "u-1",
    ownerOptions: [
      { id: "u-1", isUser: true, name: "Ana" },
      { id: "f-1", isUser: false, name: "Family Neto" },
    ],
    plan: { kind: "none" },
    selfId: "u-1",
    settlementBlocked: false,
    shiftTogether: true,
    showModeChoice: true,
    showOwner: true,
    startDate: "2027-04-12",
    triedSave: false,
    valid: true,
    whenMonth: null,
    whenYear: null,
    yearChoices: [2028],
    ...overrides,
  } as unknown as TripFormVM;

  jest.mocked(useTripFormViewModel).mockReturnValue(vm);
  render(<TripFormModal />);

  return vm;
}

beforeEach(() => jest.clearAllMocks());

describe("TripFormModal", () => {
  it("SHOULD show the fields of both columns AND save", () => {
    const vm = setup();

    expect(screen.getByTestId("travel.form.name")).toBeOnTheScreen();
    expect(screen.getByTestId("travel.form.destination-0")).toBeOnTheScreen();
    expect(screen.getByTestId("travel.form.destination-1")).toBeOnTheScreen();
    expect(screen.getByTestId("travel.form.member-u-1")).toBeOnTheScreen();
    expect(screen.getByTestId("travel.form.traveler-João")).toBeOnTheScreen();
    expect(screen.getByText("travel.form.create")).toBeOnTheScreen();

    fireEvent.press(screen.getByTestId("travel.form.save"));

    expect(vm.onSave).toHaveBeenCalled();
  });

  it("SHOULD show the weather city of each destination: change, search, pending AND on save (spec 158)", () => {
    const vm = setup({
      destinations: [
        {
          countryCode: "PT",
          geoLabel: "Lisboa, Lisboa, Portugal",
          geoStatus: "RESOLVED",
          id: "d-1",
          name: "Lisbon",
        },
        {
          countryCode: "CL",
          geoLabel: "Santiago, Chile",
          geoStatus: "AMBIGUOUS",
          id: "d-2",
          name: "Santiago",
        },
        { countryCode: "PT", geoStatus: "NOT_FOUND", id: "d-3", name: "Vila" },
        { countryCode: "PT", geoStatus: "PENDING", id: "d-4", name: "Faro" },
        { countryCode: "PT", name: "New" },
      ],
    } as never);

    expect(screen.getByText(/travel\.weather\.form\.city/)).toBeOnTheScreen();
    expect(
      screen.getByText(/travel\.weather\.form\.ambiguous/),
    ).toBeOnTheScreen();
    expect(
      screen.getByText(/travel\.weather\.form\.notFound/),
    ).toBeOnTheScreen();
    expect(
      screen.getByText(/travel\.weather\.form\.pending/),
    ).toBeOnTheScreen();
    expect(screen.getByText(/travel\.weather\.form\.onSave/)).toBeOnTheScreen();
    // A destination whose lookup has not answered can be searched by hand (it never stays stuck).
    expect(
      screen.getByTestId("travel.tripForm.destination.3.cityChange"),
    ).toBeOnTheScreen();

    fireEvent.press(
      screen.getByTestId("travel.tripForm.destination.1.cityChange"),
    );

    expect(vm.onChangeCity).toHaveBeenCalledWith("d-2");
  });

  it("SHOULD ask to move the itinerary together AND let the owner choose (spec 150 FR 22)", () => {
    const vm = setup({
      plan: { items: 4, keepOutside: 2, kind: "shift" },
    } as never);

    expect(screen.getByText("travel.form.shift.title")).toBeOnTheScreen();
    expect(
      screen.getByText(/travel\.form\.shift\.togetherHelp/),
    ).toBeOnTheScreen();
    fireEvent.press(screen.getByTestId("travel.tripForm.shift.together-keep"));
    expect(vm.onShiftChoice).toHaveBeenCalledWith("keep");
    fireEvent.press(screen.getByTestId("travel.tripForm.shift.confirm"));
    expect(vm.onPlanConfirm).toHaveBeenCalled();
    fireEvent.press(screen.getByText("travel.form.shift.back"));
    expect(vm.onPlanCancel).toHaveBeenCalled();
  });

  it("SHOULD warn about the days that left the trip AND explain keeping the dates", () => {
    setup({ plan: { days: 2, items: 5, kind: "shrink" } } as never);
    expect(
      screen.getByText(/travel\.form\.shift\.shrinkTitle/),
    ).toBeOnTheScreen();
    expect(
      screen.getByText(/travel\.form\.shift\.shrinkBody/),
    ).toBeOnTheScreen();

    setup({
      plan: { items: 4, keepOutside: 2, kind: "shift" },
      shiftTogether: false,
    } as never);
    expect(screen.getByText(/travel\.form\.shift\.keepHelp/)).toBeOnTheScreen();
  });

  it("SHOULD edit the name, the travelers AND the guests", () => {
    const vm = setup();

    fireEvent.changeText(screen.getByTestId("travel.form.name"), "Spain");
    fireEvent.press(screen.getByTestId("travel.form.member-u-1"));
    fireEvent.press(screen.getByTestId("travel.form.traveler-João"));
    fireEvent.changeText(screen.getByTestId("travel.form.guest-input"), "Ma");
    fireEvent(screen.getByTestId("travel.form.guest-input"), "submitEditing");

    expect(vm.onNameChange).toHaveBeenCalledWith("Spain");
    expect(vm.onMemberToggle).toHaveBeenCalledWith("u-1");
    expect(vm.onGuestRemove).toHaveBeenCalledWith("João");
    expect(vm.onGuestTextChange).toHaveBeenCalledWith("Ma");
    expect(vm.onAddGuest).toHaveBeenCalled();
  });

  it("SHOULD move AND remove destinations", () => {
    const vm = setup();

    fireEvent.press(screen.getByTestId("travel.form.destination-down-0"));
    fireEvent.press(screen.getByTestId("travel.form.destination-up-1"));
    fireEvent.press(screen.getByTestId("travel.form.destination-remove-1"));

    expect(vm.onDestinationMove).toHaveBeenNthCalledWith(1, 0, 1);
    expect(vm.onDestinationMove).toHaveBeenNthCalledWith(2, 1, -1);
    expect(vm.onDestinationRemove).toHaveBeenCalledWith(1);
  });

  it("SHOULD open the destination form, then fill AND confirm it", () => {
    const vm = setup();

    fireEvent.press(screen.getByTestId("travel.form.add-destination"));
    expect(vm.onToggleAdding).toHaveBeenCalled();
    screen.unmount();

    const open = setup({
      adding: true,
      draft: { countryCode: "PT", name: "Sintra" },
    });

    fireEvent.changeText(
      screen.getByTestId("travel.form.destination-name"),
      "Faro",
    );
    fireEvent.press(screen.getByTestId("travel.form.add-destination-confirm"));

    expect(open.onDraftChange).toHaveBeenCalledWith({ name: "Faro" });
    expect(open.onAddDestination).toHaveBeenCalled();
  });

  it("SHOULD show the suggested currency hint", () => {
    setup({ currency: "EUR", currencyHint: { country: "Portugal" } });

    expect(screen.getByTestId("travel.form.currency")).toBeOnTheScreen();
  });

  it("SHOULD offer the owner switch only when there is more than one owner", () => {
    const vm = setup();

    fireEvent.press(screen.getByText("Family Neto"));
    expect(vm.onOwnerChange).toHaveBeenCalledWith("f-1");
    screen.unmount();

    setup({ showOwner: false });
    expect(screen.queryByTestId("travel.form.owner")).toBeNull();
  });

  it("SHOULD word the move to a family when editing a personal trip", () => {
    setup({ isEditing: true });

    expect(screen.getByText("travel.form.moveToFamily")).toBeOnTheScreen();
    expect(screen.getByText("travel.form.editTitle")).toBeOnTheScreen();
    expect(screen.getByText("travel.form.save")).toBeOnTheScreen();
  });

  it("SHOULD suggest the guest names used before AND the typed one", () => {
    const vm = setup({ guestSuggestions: ["Marta"], guestText: "Mar" });

    fireEvent.press(screen.getByTestId("travel.form.guest-suggestion-Marta"));
    fireEvent.press(screen.getByTestId("travel.form.add-guest"));

    expect(vm.onAddGuest).toHaveBeenNthCalledWith(1, "Marta");
    expect(vm.onAddGuest).toHaveBeenNthCalledWith(2);
  });

  it("SHOULD show what is missing after a failed save AND the refusal of the API", () => {
    setup({
      errors: {
        destinations: true,
        duration: false,
        end: true,
        estimate: false,
        name: true,
        notes: false,
        start: true,
        travelers: true,
        when: false,
      },
      failureKey: "travel.errors.TRIP_DATES_INVALID",
      triedSave: true,
    });

    expect(
      screen.getByText("travel.form.destinationsRequired"),
    ).toBeOnTheScreen();
    expect(screen.getByText("travel.form.travelersRequired")).toBeOnTheScreen();
    expect(screen.getByTestId("travel.form.error")).toBeOnTheScreen();
  });

  it("SHOULD open the icon picker AND show it when open", () => {
    const vm = setup();

    fireEvent.press(screen.getByTestId("travel.form.change-icon"));
    expect(vm.onIconOpen).toHaveBeenCalled();
    screen.unmount();

    setup({ iconOpen: true });
    expect(screen.getByTestId("icon-picker")).toBeOnTheScreen();
  });

  it("SHOULD show the loading AND not found states of a trip being edited", () => {
    setup({ isEditing: true, isLoading: true });
    expect(screen.queryByTestId("travel.form.name")).toBeNull();
    screen.unmount();

    const vm = setup({ isEditing: true, isNotFound: true });
    fireEvent.press(screen.getByText("common.actions.close", { exact: true }));
    expect(vm.onClose).toHaveBeenCalled();
  });

  it("SHOULD ask to redistribute the shares of the removed travelers (spec 159 FR 27)", () => {
    const vm = setup({
      sharesConflict: [
        {
          id: "t",
          name: "Ana",
          paidCount: 1,
          settlementCount: 0,
          shareCount: 3,
        },
      ],
    } as never);

    fireEvent.press(screen.getByText("travel.split.removeTraveler.action"));

    expect(vm.onSharesConfirm).toHaveBeenCalledTimes(1);
  });

  it("SHOULD send the user to the settlements WHEN a removed traveler is on one (spec 160 FR 28)", () => {
    const vm = setup({
      settlementBlocked: true,
      sharesConflict: [
        {
          id: "t",
          name: "Bia",
          paidCount: 0,
          settlementCount: 2,
          shareCount: 0,
        },
      ],
    } as never);

    expect(
      screen.getByText(/travel\.settle\.removeTraveler\.body/),
    ).toBeOnTheScreen();

    fireEvent.press(screen.getByText("travel.settle.removeTraveler.action"));

    expect(vm.onSettlementsOpen).toHaveBeenCalledTimes(1);
    expect(vm.onSharesConfirm).not.toHaveBeenCalled();
  });
});

describe("TripFormModal ideas (spec 164 FR 5–8, 13)", () => {
  it("SHOULD offer the dates / idea choice on a new trip AND switch", () => {
    const dates = setup();

    expect(screen.getByTestId("travel.form.modeDates")).toBeOnTheScreen();
    expect(screen.getByTestId("travel.form.modeIdea")).toBeOnTheScreen();

    fireEvent.press(screen.getByTestId("travel.form.modeIdea"));
    expect(dates.onModeChange).toHaveBeenCalledWith("idea");
    screen.unmount();

    const idea = setup({ isIdea: true, mode: "idea" });
    fireEvent.press(screen.getByTestId("travel.form.modeDates"));
    expect(idea.onModeChange).toHaveBeenCalledWith("dates");
  });

  it("SHOULD show the idea fields, the estimate box AND the live hint in idea mode", () => {
    const vm = setup({
      durationText: "15",
      estimateCents: 3800000,
      estimateHint: {
        amountText: "R$ 38,000",
        days: 15,
        isPerPerson: false,
        perDayText: "R$ 2,533",
        perPersonText: "R$ 19,000",
        totalText: "R$ 38,000",
        travelerCount: 2,
      },
      estimateMode: TripEstimateMode.TOTAL,
      extrasOpen: true,
      isIdea: true,
      mode: "idea",
      notes: "See the cherry blossoms",
      whenMonth: 4,
      whenYear: 2028,
    });

    expect(screen.queryByTestId("travel.form.start-date")).toBeNull();
    expect(screen.queryByTestId("travel.form.end-date")).toBeNull();
    expect(screen.getByText("travel.form.newIdeaTitle")).toBeOnTheScreen();
    expect(screen.getByText("travel.form.saveIdea")).toBeOnTheScreen();
    expect(screen.getByTestId("travel.form.whenMonth")).toBeOnTheScreen();
    expect(screen.getByTestId("travel.form.whenYear")).toBeOnTheScreen();
    expect(screen.getByTestId("travel.form.duration")).toBeOnTheScreen();
    expect(screen.getByTestId("travel.form.estimateMode")).toBeOnTheScreen();
    expect(screen.getByTestId("travel.form.estimateAmount")).toBeOnTheScreen();
    expect(screen.getByTestId("travel.form.notes")).toBeOnTheScreen();
    expect(
      screen.getByText(/travel\.idea\.estimate\.hintPerDayDays/),
    ).toBeOnTheScreen();
    expect(
      screen.getByText(/travel\.idea\.estimate\.hintPerPerson/),
    ).toBeOnTheScreen();

    fireEvent.changeText(screen.getByTestId("travel.form.duration"), "20");
    fireEvent.changeText(
      screen.getByTestId("travel.form.estimateAmount"),
      "12345",
    );
    fireEvent.changeText(screen.getByTestId("travel.form.notes"), "Hello");
    fireEvent.press(screen.getByTestId("travel.form.estimateMode-PER_PERSON"));
    fireEvent.press(screen.getByTestId("travel.form.whenMonth"));
    fireEvent.press(screen.getByTestId("travel.form.whenMonth-option-4"));
    fireEvent.press(screen.getByTestId("travel.form.whenYear"));
    fireEvent.press(screen.getByTestId("travel.form.whenYear-option-2028"));
    fireEvent.press(screen.getByTestId("travel.form.extrasToggle"));

    expect(vm.onDurationChange).toHaveBeenCalledWith("20");
    expect(vm.onEstimateAmountChange).toHaveBeenCalledWith(12345);
    expect(vm.onNotesChange).toHaveBeenCalledWith("Hello");
    expect(vm.onEstimateModeChange).toHaveBeenCalledWith("PER_PERSON");
    expect(vm.onWhenMonthChange).toHaveBeenCalledWith("4");
    expect(vm.onWhenYearChange).toHaveBeenCalledWith("2028");
    expect(vm.onExtrasToggle).toHaveBeenCalled();
  });

  it("SHOULD show the per-person live hint AND the idea errors", () => {
    setup({
      errors: {
        destinations: false,
        duration: true,
        end: false,
        estimate: true,
        name: false,
        notes: true,
        start: false,
        travelers: false,
        when: true,
      },
      estimateHint: {
        amountText: "R$ 9,000",
        days: 10,
        isPerPerson: true,
        perDayText: "R$ 2,700",
        perPersonText: "R$ 9,000",
        totalText: "R$ 27,000",
        travelerCount: 3,
      },
      extrasOpen: true,
      isIdea: true,
      mode: "idea",
      triedSave: true,
    });

    expect(
      screen.getByText(/travel\.idea\.estimate\.hintPerPersonTimes/),
    ).toBeOnTheScreen();
    expect(
      screen.getByText(/travel\.idea\.estimate\.perDayLine/),
    ).toBeOnTheScreen();
    expect(
      screen.getByText("travel.errors.TRIP_IDEA_WHEN_INVALID"),
    ).toBeOnTheScreen();
    expect(
      screen.getByText("travel.errors.TRIP_IDEA_DURATION_INVALID"),
    ).toBeOnTheScreen();
    expect(
      screen.getByText("travel.errors.TRIP_ESTIMATE_INVALID"),
    ).toBeOnTheScreen();
    expect(
      screen.getByText("travel.errors.TRIP_NOTES_TOO_LONG"),
    ).toBeOnTheScreen();
  });

  it("SHOULD keep the estimate AND note collapsed in date mode until opened", () => {
    const closed = setup({ extrasOpen: false });

    expect(screen.queryByTestId("travel.form.estimateAmount")).toBeNull();
    expect(screen.queryByTestId("travel.form.notes")).toBeNull();
    fireEvent.press(screen.getByTestId("travel.form.extrasToggle"));
    expect(closed.onExtrasToggle).toHaveBeenCalled();
    screen.unmount();

    setup({ estimateCents: 100000, extrasOpen: true, notes: "From idea" });

    expect(screen.getByTestId("travel.form.estimateAmount")).toBeOnTheScreen();
    expect(screen.getByTestId("travel.form.notes")).toBeOnTheScreen();
    expect(screen.queryByTestId("travel.form.whenYear")).toBeNull();
  });

  it("SHOULD edit an idea without the mode choice, with its title AND save label", () => {
    setup({
      durationText: "10",
      extrasOpen: true,
      isEditing: true,
      isIdea: true,
      mode: "idea",
      showModeChoice: false,
      whenMonth: 4,
      whenYear: 2028,
    });

    expect(screen.queryByTestId("travel.form.modeIdea")).toBeNull();
    expect(screen.getByText("travel.form.editIdeaTitle")).toBeOnTheScreen();
    expect(screen.getByText("travel.form.saveIdea")).toBeOnTheScreen();
    expect(screen.getByTestId("travel.form.notes")).toBeOnTheScreen();
  });
});

describe("TripFormModal wide idea layout (spec 164)", () => {
  it("SHOULD show the idea note AND estimate in the two columns on a wide screen", () => {
    jest.mocked(useBreakpoint).mockReturnValue("expanded");

    try {
      setup({
        durationText: "15",
        estimateCents: 3800000,
        estimateHint: {
          amountText: "R$ 38,000",
          days: 15,
          isPerPerson: false,
          perDayText: "R$ 2,533",
          perPersonText: "R$ 19,000",
          totalText: "R$ 38,000",
          travelerCount: 2,
        },
        estimateMode: TripEstimateMode.TOTAL,
        extrasOpen: false,
        isIdea: true,
        mode: "idea",
        notes: "See the cherry blossoms",
        whenMonth: 4,
        whenYear: 2028,
      });

      expect(screen.getByTestId("travel.form.notes")).toBeOnTheScreen();
      expect(
        screen.getByTestId("travel.form.estimateAmount"),
      ).toBeOnTheScreen();
      expect(screen.getByTestId("travel.form.whenMonth")).toBeOnTheScreen();
      expect(screen.queryByTestId("travel.form.start-date")).toBeNull();
      expect(screen.getByTestId("travel.form.save")).toBeOnTheScreen();
    } finally {
      jest.mocked(useBreakpoint).mockReturnValue("compact");
    }
  });
});

describe("TripFormModal wide dates, move notices AND country variants (spec 146/150/158/164)", () => {
  it("SHOULD show the move notes, empty date fields, weather fallbacks AND non-self member chip on wide", () => {
    jest.mocked(useBreakpoint).mockReturnValue("expanded");

    try {
      setup({
        adding: true,
        budgetLinesRemoved: 2,
        destinations: [
          {
            countryCode: "ZZ",
            geoStatus: "MANUAL",
            id: "d-1",
            name: "Nowhere",
          },
          {
            countryCode: "PT",
            geoStatus: "AMBIGUOUS",
            id: "d-2",
            name: "Lisbon",
          },
        ],
        draft: { countryCode: "", name: "Nowhere" },
        endDate: undefined,
        errors: {
          destinations: false,
          duration: false,
          end: false,
          estimate: false,
          name: false,
          notes: false,
          start: false,
          travelers: false,
          when: false,
        },
        guestSuggestions: ["Marta"],
        guestText: "João",
        memberChips: [{ label: "Pedro", selected: false, userId: "u-2" }],
        movingWithLinks: true,
        savingsSourcesRemoved: 1,
        savingsTransferUnlinked: true,
        showOwner: true,
        startDate: undefined,
      } as never);

      expect(
        screen.getByText(/travel\.move\.budgetLinesRemoved/),
      ).toBeOnTheScreen();
      expect(
        screen.getByText(/travel\.move\.savingsSourcesRemoved/),
      ).toBeOnTheScreen();
      expect(
        screen.getByText("travel.move.savingsTransferUnlinked"),
      ).toBeOnTheScreen();
      expect(screen.getByText("travel.move.personalVisible")).toBeOnTheScreen();
      expect(screen.getByText(/travel\.weather\.form\.city/)).toBeOnTheScreen();
      expect(
        screen.getByText(/travel\.weather\.form\.ambiguous/),
      ).toBeOnTheScreen();
      expect(screen.getByText(/ZZ/)).toBeOnTheScreen();
      expect(screen.getByText("Pedro")).toBeOnTheScreen();
      expect(screen.queryByTestId("travel.form.add-guest")).toBeNull();
    } finally {
      jest.mocked(useBreakpoint).mockReturnValue("compact");
    }
  });

  it("SHOULD show the removed shares message without guest expenses AND keep the shift help without a start date", () => {
    setup({
      plan: { items: 4, keepOutside: 2, kind: "shift" },
      sharesConflict: [
        {
          id: "t",
          name: "Ana",
          paidCount: 0,
          settlementCount: 0,
          shareCount: 2,
        },
      ],
      shiftTogether: true,
      startDate: undefined,
    } as never);

    expect(
      screen.getByText(/travel\.form\.shift\.togetherHelp/),
    ).toBeOnTheScreen();
    expect(
      screen.getByText("travel.split.removeTraveler.action"),
    ).toBeOnTheScreen();
  });

  it("SHOULD render every estimate hint variant", () => {
    setup({
      estimateHint: {
        amountText: "R$ 9,000",
        days: 10,
        isPerPerson: true,
        perPersonText: "R$ 9,000",
        totalText: "R$ 27,000",
        travelerCount: 3,
      },
      extrasOpen: true,
      isIdea: true,
      mode: "idea",
    });
    expect(
      screen.getByText(/travel\.idea\.estimate\.hintPerPersonTimes/),
    ).toBeOnTheScreen();
    expect(screen.queryByText(/travel\.idea\.estimate\.perDayLine/)).toBeNull();
    screen.unmount();

    setup({
      estimateHint: {
        amountText: "R$ 38,000",
        days: null,
        isPerPerson: false,
        perDayText: "R$ 2,533",
        perPersonText: "R$ 19,000",
        totalText: "R$ 38,000",
        travelerCount: 2,
      } as never,
      extrasOpen: true,
      isIdea: true,
      mode: "idea",
    });
    expect(
      screen.getByText(/travel\.idea\.estimate\.hintPerDay /),
    ).toBeOnTheScreen();
    screen.unmount();

    setup({
      estimateHint: {
        amountText: "R$ 38,000",
        days: 15,
        isPerPerson: false,
        perPersonText: "R$ 19,000",
        totalText: "R$ 38,000",
        travelerCount: 2,
      },
      extrasOpen: true,
      isIdea: true,
      mode: "idea",
    });
    expect(
      screen.getByText(/travel\.idea\.estimate\.hintPerPerson/),
    ).toBeOnTheScreen();
    expect(screen.queryByText(/hintPerDay/)).toBeNull();
  });
});
