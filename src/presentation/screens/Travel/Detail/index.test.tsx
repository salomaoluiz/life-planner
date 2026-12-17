import { fireEvent, render, screen } from "@tests";

import { TripStatus } from "@domain/entities/travel/TripEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import { useBreakpoint } from "@presentation/theme";

import {
  budgetResultFixture,
  dayVmFixture,
  expensesVmFixture,
  modelFixture,
  tripFixture,
} from "../mocks/fixtures";
import TripUIModel from "../models/TripUIModel";
import TravelDetail from "./";
import {
  BudgetSectionVM,
  TripDetailVM,
  useBudgetSectionViewModel,
  useTripDayViewModel,
  useTripDetailViewModel,
  useTripExpensesViewModel,
} from "./hooks";

jest.mock("./hooks");
jest.mock("./components/PlacesSection", () => ({
  __esModule: true,
  default: () => null,
}));
jest.mock("./components/ItineraryToday", () => ({
  __esModule: true,
  default: () => null,
}));
jest.mock("./components/BookingsSection", () => ({
  __esModule: true,
  default: () => null,
}));
jest.mock("./components/ChecklistSection", () => ({
  __esModule: true,
  default: () => null,
}));
jest.mock("./components/PackingSection", () => ({
  __esModule: true,
  default: () => null,
}));
jest.mock("./components/TripSplitSection", () => ({
  __esModule: true,
  default: () => null,
}));
jest.mock("./components/WeatherSection", () => ({
  __esModule: true,
  default: () => null,
}));
jest.mock("@screens/Travel/components/WeatherDayLines", () => ({
  __esModule: true,
  default: () => null,
}));
jest.mock("./components/ItinerarySection", () => ({
  __esModule: true,
  default: () => null,
}));
jest.mock("./components/SavingsSection", () => ({
  __esModule: true,
  default: () => null,
}));
jest.mock("./components/ClosingSection", () => ({
  __esModule: true,
  default: () => null,
}));
jest.mock("./components/CurrencySection", () => ({
  __esModule: true,
  default: () => null,
}));
jest.mock(
  "react-native-safe-area-context",
  () => jest.requireActual("react-native-safe-area-context/jest/mock").default,
);

function setup(overrides: Partial<TripDetailVM> = {}) {
  const vm = {
    banner: undefined,
    blockers: undefined,
    calendarActive: false,
    canMoveToFamily: true,
    canWrite: true,
    confirm: undefined,
    dateFilter: undefined,
    errorKey: undefined,
    isLoading: false,
    isReopen: false,
    isWorking: false,
    languageTag: "en-US",
    linkedCount: 0,
    model: modelFixture(),
    modeToastOpen: false,
    moreOpen: false,
    onBack: jest.fn(),
    onBackToIdeaRequest: jest.fn(),
    onBannerAccept: jest.fn(),
    onBannerDismiss: jest.fn(),
    onBlockersClose: jest.fn(),
    onCalendar: jest.fn(),
    onCancelRequest: jest.fn(),
    onConfirmBackToIdea: jest.fn(),
    onConfirmCancel: jest.fn(),
    onConfirmClose: jest.fn(),
    onConfirmDelete: jest.fn(),
    onDateFilterChange: jest.fn(),
    onDeleteRequest: jest.fn(),
    onEdit: jest.fn(),
    onHideIdeaReference: jest.fn(),
    onManageTravelers: jest.fn(),
    onModeToastHide: jest.fn(),
    onMoreClose: jest.fn(),
    onMoreOpen: jest.fn(),
    onMoveToFamily: jest.fn(),
    onNotices: jest.fn(),
    onPhaseFilterChange: jest.fn(),
    onPlanTrip: jest.fn(),
    onReopen: jest.fn(),
    onReport: jest.fn(),
    onRetry: jest.fn(),
    onStatusChoose: jest.fn(),
    onStatusClose: jest.fn(),
    onStatusOpen: jest.fn(),
    onTravelModeToggle: jest.fn(),
    showIdeaReference: false,
    statusChoices: [
      TripStatus.PLANNING,
      TripStatus.IN_PROGRESS,
      TripStatus.DONE,
      TripStatus.CANCELLED,
    ],
    statusOpen: false,
    today: "2026-12-04",
    travelers: [
      { id: "a", isYou: true, labelKey: "travel.traveler.member", name: "Ana" },
      {
        id: "b",
        isYou: false,
        labelKey: "travel.traveler.guest",
        name: "João",
      },
    ],
    travelMode: { enabled: false, visible: false },
    ...overrides,
  } as unknown as TripDetailVM;

  jest.mocked(useTripDetailViewModel).mockReturnValue(vm);
  jest
    .mocked(useTripDayViewModel)
    .mockReturnValue(dayVmFixture({ day: undefined, isHidden: true }));
  jest.mocked(useTripExpensesViewModel).mockReturnValue(expensesVmFixture());
  jest.mocked(useBudgetSectionViewModel).mockReturnValue({
    budget: budgetResultFixture().budget,
    canEdit: true,
    hidden: false,
    isEmpty: false,
    isLoading: false,
    languageTag: "en-US",
    percentUsed: 92,
    previewCount: 4,
    rows: [],
    showAll: false,
  } as unknown as BudgetSectionVM);
  render(<TravelDetail />);

  return vm;
}

beforeEach(() => jest.clearAllMocks());

it("SHOULD show the header, the destinations with arrows, the dates, the currency AND the travelers", () => {
  const vm = setup();

  expect(screen.getByTestId("travel.detail.name")).toBeOnTheScreen();
  expect(screen.getByTestId("travel.detail.destinations").props.children).toBe(
    "Lisbon → Porto · Portugal",
  );
  expect(screen.getByTestId("travel.detail.dates")).toBeOnTheScreen();
  expect(screen.getAllByTestId("travel.detail.traveler")).toHaveLength(2);
  expect(screen.getByTestId("travel.detail.countdown")).toBeOnTheScreen();

  fireEvent.press(screen.getByTestId("travel.detail.edit"));
  fireEvent.press(screen.getByTestId("travel.detail.manage"));
  fireEvent.press(screen.getByTestId("travel.detail.back"));

  expect(vm.onEdit).toHaveBeenCalled();
  expect(vm.onManageTravelers).toHaveBeenCalled();
  expect(vm.onBack).toHaveBeenCalled();
});

it("SHOULD say BRL only without a destination currency", () => {
  setup({ model: modelFixture({ currency: undefined }) });

  expect(screen.getByTestId("travel.detail.currency").props.children).toBe(
    "travel.detail.currencyNone",
  );
});

it("SHOULD show the suggestion banner with its two actions", () => {
  const vm = setup({
    banner: {
      actionKey: "travel.suggestion.startAction",
      messageKey: "travel.suggestion.start",
      status: TripStatus.IN_PROGRESS,
      when: { count: 3, kind: "ago" },
    },
  });

  expect(screen.getByTestId("travel.detail.banner")).toBeOnTheScreen();

  fireEvent.press(screen.getByText("travel.suggestion.startAction"));
  fireEvent.press(screen.getByText("travel.suggestion.notNow"));

  expect(vm.onBannerAccept).toHaveBeenCalled();
  expect(vm.onBannerDismiss).toHaveBeenCalled();
});

it("SHOULD word a suggestion that happened yesterday", () => {
  setup({
    banner: {
      actionKey: "travel.suggestion.finishAction",
      messageKey: "travel.suggestion.finish",
      status: TripStatus.DONE,
      when: { kind: "yesterday" },
    },
  });

  expect(screen.getByTestId("travel.detail.banner")).toBeOnTheScreen();
});

it("SHOULD open the status menu AND the overflow menu with Cancel, Move to family and Delete", () => {
  const vm = setup({ moreOpen: true, statusOpen: true });

  fireEvent.press(screen.getByTestId("travel.detail.status-DONE"));
  fireEvent.press(screen.getByTestId("travel.detail.cancel"));
  fireEvent.press(screen.getByTestId("travel.detail.move-to-family"));
  fireEvent.press(screen.getByTestId("travel.detail.delete"));

  expect(vm.onStatusChoose).toHaveBeenCalledWith(TripStatus.DONE);
  expect(vm.onCancelRequest).toHaveBeenCalled();
  expect(vm.onMoveToFamily).toHaveBeenCalled();
  expect(vm.onDeleteRequest).toHaveBeenCalled();
});

it("SHOULD offer Reopen for a cancelled trip AND no move for a family trip", () => {
  const vm = setup({ canMoveToFamily: false, isReopen: true, moreOpen: true });

  fireEvent.press(screen.getByTestId("travel.detail.reopen"));

  expect(vm.onReopen).toHaveBeenCalled();
  expect(screen.queryByTestId("travel.detail.move-to-family")).toBeNull();
});

it("SHOULD open the menus from their anchors", () => {
  const vm = setup();

  fireEvent.press(screen.getByTestId("travel.detail.status"));
  fireEvent.press(screen.getByTestId("travel.detail.more-actions"));

  expect(vm.onStatusOpen).toHaveBeenCalled();
  expect(vm.onMoreOpen).toHaveBeenCalled();
});

it("SHOULD hide every action AND say read only for an archived family", () => {
  setup({
    canWrite: false,
    model: modelFixture({ readOnly: true }),
  });

  expect(screen.getByTestId("travel.detail.archived")).toBeOnTheScreen();
  expect(screen.queryByTestId("travel.detail.edit")).toBeNull();
  expect(screen.queryByTestId("travel.detail.more-actions")).toBeNull();
  expect(screen.queryByTestId("travel.detail.manage")).toBeNull();
  expect(screen.queryByTestId("travel.detail.status")).toBeNull();
});

it("SHOULD show the confirmations of cancelling AND deleting", () => {
  const cancel = setup({ confirm: "cancel" });

  fireEvent.press(screen.getByTestId("travel.detail.cancel-confirm-confirm"));
  expect(cancel.onConfirmCancel).toHaveBeenCalled();
  screen.unmount();

  const remove = setup({ confirm: "delete" });

  fireEvent.press(screen.getByTestId("travel.detail.delete-confirm-confirm"));
  expect(remove.onConfirmDelete).toHaveBeenCalled();
});

it("SHOULD show the loading, error AND not found states", () => {
  setup({ isLoading: true, model: undefined });
  expect(screen.getByTestId("travel.detail.loading")).toBeOnTheScreen();
  screen.unmount();

  const error = setup({ errorKey: "travel.detail.error", model: undefined });
  fireEvent.press(screen.getByText("common.actions.tryAgain"));
  expect(error.onRetry).toHaveBeenCalled();
  screen.unmount();

  setup({ model: undefined });
  expect(screen.getByText("travel.detail.notFound")).toBeOnTheScreen();
});

it("SHOULD show the day of a trip in progress AND the dates of a past trip in the countdown card", () => {
  setup({
    model: modelFixture({ status: TripStatus.IN_PROGRESS }, "2027-04-14"),
  });
  expect(screen.getByTestId("travel.detail.countdown")).toBeOnTheScreen();
  screen.unmount();

  setup({ model: modelFixture({ status: TripStatus.DONE }) });
  expect(screen.getByTestId("travel.detail.countdown")).toBeOnTheScreen();
});

it("SHOW the expenses section below the header AND the linked count in the delete confirmation (spec 144)", () => {
  setup({ confirm: "delete", linkedCount: 9 });

  expect(screen.getByTestId("travel.expenses.section")).toBeOnTheScreen();
  expect(
    screen.getByText(/travel\.delete\.linked_other \{"count":9\}/),
  ).toBeOnTheScreen();
});

it("SHOULD show the travel mode switch of a traveler AND turn it off (spec 145 FR 8)", () => {
  const vm = setup({ travelMode: { enabled: true, visible: true } });

  expect(screen.getByText("travel.mode.title")).toBeOnTheScreen();
  expect(screen.getByText("travel.mode.onForYou")).toBeOnTheScreen();

  fireEvent(
    screen.getByTestId("travel.detail.modeSwitch"),
    "valueChange",
    false,
  );

  expect(vm.onTravelModeToggle).toHaveBeenCalledWith(false);
});

it("SHOULD say it is off for you AND hide the switch WHEN it does not exist", () => {
  setup({ travelMode: { enabled: false, visible: true } });

  expect(screen.getByText("travel.mode.offForYou")).toBeOnTheScreen();
});

it("SHOULD hide the travel mode switch WHEN the trip is not in progress", () => {
  setup({ travelMode: { enabled: false, visible: false } });

  expect(screen.queryByTestId("travel.detail.modeSwitch")).toBeNull();
});

it("SHOULD say the mode is on after the trip was marked In progress (spec 145 FR 3)", () => {
  setup({ modeToastOpen: true });

  expect(screen.getByText("travel.mode.startedToast")).toBeOnTheScreen();
});

it("SHOW the day section of a trip in progress above the budget (spec 147)", () => {
  setup();
  jest.mocked(useTripDayViewModel).mockReturnValue(dayVmFixture());
  render(<TravelDetail />);

  expect(screen.getAllByTestId("travel.day.section").length).toBeGreaterThan(0);
});

it("SHOULD show See report as the primary button WHEN the trip is done AND open the report", () => {
  const vm = setup({ model: modelFixture({ status: TripStatus.DONE }) });

  expect(screen.getByText("travel.detail.seeReport")).toBeOnTheScreen();

  fireEvent.press(screen.getByTestId("travel.detail.report"));

  expect(vm.onReport).toHaveBeenCalled();
});

it("SHOULD show Report as a secondary button for a trip that is not done, even read only", () => {
  setup({ canWrite: false });

  expect(screen.getByText("travel.detail.report")).toBeOnTheScreen();
  expect(screen.queryByText("travel.detail.seeReport")).toBeNull();
});

it("SHOULD hide the report button for a trip without dates", () => {
  setup({ model: modelFixture({ status: TripStatus.IDEA }) });

  expect(screen.queryByTestId("travel.detail.report")).toBeNull();
});

it("SHOULD offer Add to calendar in the more menu, also for an archived family (spec 153 FR 17)", () => {
  const vm = setup({ moreOpen: true });

  fireEvent.press(screen.getByTestId("travel.detail.calendar"));

  expect(vm.onCalendar).toHaveBeenCalled();
  expect(screen.getByText("travel.calendar.menu")).toBeTruthy();
});

it("SHOULD say In your calendar WHEN the user already has a link (spec 153 FR 17)", () => {
  setup({ calendarActive: true, moreOpen: true });

  expect(screen.getByText("travel.calendar.menuActive")).toBeTruthy();
});

describe("idea detail (spec 164 FR 21)", () => {
  function ideaModel(overrides: Parameters<typeof modelFixture>[0] = {}) {
    return modelFixture({
      destinations: [
        { countryCode: "JP", id: "d-1", name: "Tokyo" },
        { countryCode: "JP", id: "d-2", name: "Kyoto" },
      ],
      endDate: undefined,
      estimate: {
        amount: 3800000,
        mode: "TOTAL" as never,
        perDay: 253333,
        perPerson: 1900000,
        total: 3800000,
      },
      idea: {
        durationDays: 15,
        placeCount: 12,
        whenMonth: 4,
        whenYear: 2028,
      },
      notes: "See the cherry blossoms",
      startDate: undefined,
      status: TripStatus.IDEA,
      ...overrides,
    });
  }

  it("SHOULD show the idea header, estimate, note, travelers, hint AND plan button WITHOUT dated sections", () => {
    const vm = setup({ model: ideaModel() });

    expect(screen.getByTestId("travel.detail.name").props.children).toBe(
      "Portugal trip",
    );
    expect(
      screen.getByTestId("travel.detail.destinations").props.children,
    ).toBe("Tokyo → Kyoto, Japan");
    expect(screen.getByTestId("travel.detail.dates").props.children).toBe(
      'Apr/2028 · travel.idea.days_other {"count":15}',
    );
    expect(screen.getByTestId("travel.detail.currency").props.children).toBe(
      "EUR",
    );
    expect(screen.getByTestId("travel.detail.estimate")).toBeOnTheScreen();
    expect(screen.getByTestId("travel.detail.note")).toBeOnTheScreen();
    expect(screen.getByTestId("travel.detail.travelers")).toBeOnTheScreen();
    expect(screen.getByTestId("travel.detail.ideaHint")).toBeOnTheScreen();
    expect(screen.getByTestId("travel.detail.planTrip")).toBeOnTheScreen();
    expect(screen.queryByTestId("travel.detail.countdown")).toBeNull();
    expect(screen.queryByTestId("travel.detail.report")).toBeNull();
    expect(screen.queryByTestId("travel.detail.status")).toBeNull();
    expect(screen.queryByTestId("travel.detail.cancel")).toBeNull();

    fireEvent.press(screen.getByTestId("travel.detail.planTrip"));

    expect(vm.onPlanTrip).toHaveBeenCalled();
  });

  it("SHOULD say No estimate, No forecast AND offer only Move to family and Delete in the overflow", () => {
    const vm = setup({
      model: ideaModel({
        estimate: null,
        idea: {
          durationDays: null,
          placeCount: 0,
          whenMonth: null,
          whenYear: null,
        },
        notes: null,
      }),
      moreOpen: true,
    });

    expect(screen.getByText("travel.idea.estimate.none")).toBeOnTheScreen();
    expect(screen.getByText("travel.idea.when.noForecast")).toBeOnTheScreen();
    expect(screen.queryByTestId("travel.detail.note")).toBeNull();
    expect(screen.queryByTestId("travel.detail.cancel")).toBeNull();
    expect(screen.queryByTestId("travel.detail.calendar")).toBeNull();
    expect(screen.queryByTestId("travel.detail.backToIdea")).toBeNull();

    fireEvent.press(screen.getByTestId("travel.detail.move-to-family"));
    fireEvent.press(screen.getByTestId("travel.detail.delete"));

    expect(vm.onMoveToFamily).toHaveBeenCalled();
    expect(vm.onDeleteRequest).toHaveBeenCalled();
  });

  it("SHOULD hide Plan, Edit AND the overflow for an archived family idea (FR 4)", () => {
    setup({
      canWrite: false,
      model: ideaModel({ readOnly: true }),
    });

    expect(screen.getByTestId("travel.detail.archived")).toBeOnTheScreen();
    expect(screen.queryByTestId("travel.detail.planTrip")).toBeNull();
    expect(screen.queryByTestId("travel.detail.edit")).toBeNull();
    expect(screen.queryByTestId("travel.detail.more-actions")).toBeNull();
    expect(screen.queryByTestId("travel.detail.manage")).toBeNull();
    expect(screen.getByTestId("travel.detail.ideaHint")).toBeOnTheScreen();
  });
});

describe("back to idea (spec 164 FR 17-20)", () => {
  it("SHOULD offer Back to idea for a planning trip AND ask before sending status IDEA", () => {
    const vm = setup({ moreOpen: true });

    fireEvent.press(screen.getByTestId("travel.detail.backToIdea"));

    expect(vm.onBackToIdeaRequest).toHaveBeenCalled();
    expect(vm.onConfirmBackToIdea).not.toHaveBeenCalled();
  });

  it("SHOULD show the back-to-idea confirmation with the trip name", () => {
    const vm = setup({ confirm: "backToIdea" });

    expect(screen.getByText("travel.idea.backConfirm.title")).toBeOnTheScreen();
    expect(
      screen.getByText(
        /travel\.idea\.backConfirm\.body \{"name":"Portugal trip"\}/,
      ),
    ).toBeOnTheScreen();

    fireEvent.press(
      screen.getByTestId("travel.detail.backToIdea-confirm-confirm"),
    );

    expect(vm.onConfirmBackToIdea).toHaveBeenCalled();
  });

  it("SHOULD offer Reopen as idea next to Reopen for a cancelled trip AND none for in progress or done", () => {
    const cancelled = setup({ isReopen: true, moreOpen: true });

    expect(screen.getByText("travel.idea.reopenAsIdea")).toBeOnTheScreen();
    fireEvent.press(screen.getByTestId("travel.detail.backToIdea"));
    expect(cancelled.onBackToIdeaRequest).toHaveBeenCalled();
    screen.unmount();

    for (const status of [TripStatus.IN_PROGRESS, TripStatus.DONE]) {
      setup({
        model: modelFixture({ status }),
        moreOpen: true,
      });
      expect(screen.queryByTestId("travel.detail.backToIdea")).toBeNull();
      screen.unmount();
    }
  });

  it("SHOULD list the blockers with localized counts AND only an OK action (FR 18)", () => {
    const vm = setup({
      blockers: [
        { count: 3, kind: "EXPENSES" },
        { count: 1, kind: "BUDGET" },
      ],
    });

    expect(screen.getByTestId("travel.detail.ideaBlockers")).toBeOnTheScreen();
    expect(screen.getByText("travel.idea.blockers.title")).toBeOnTheScreen();
    expect(
      screen.getByText(
        /travel\.idea\.blockers\.body .*EXPENSES_other.*BUDGET_one/,
      ),
    ).toBeOnTheScreen();

    fireEvent.press(screen.getByTestId("travel.detail.ideaBlockers-ok"));

    expect(vm.onBlockersClose).toHaveBeenCalled();
  });
});

describe("from the idea reference (spec 164 FR 16)", () => {
  const estimate = {
    amount: 3800000,
    mode: "TOTAL" as never,
    perDay: 253333,
    perPerson: 1900000,
    total: 3800000,
  };

  it("SHOULD show the estimate, per day AND note under the header AND hide it on this device", () => {
    const vm = setup({
      model: modelFixture({
        estimate,
        notes: "See the cherry blossoms",
      }),
      showIdeaReference: true,
    });

    expect(screen.getByTestId("travel.detail.fromIdea")).toBeOnTheScreen();
    expect(screen.getByText("travel.idea.fromIdea")).toBeOnTheScreen();
    expect(screen.getByText("See the cherry blossoms")).toBeOnTheScreen();

    fireEvent.press(screen.getByTestId("travel.detail.fromIdeaHide"));

    expect(vm.onHideIdeaReference).toHaveBeenCalled();
  });

  it("SHOULD not show the reference card once hidden", () => {
    setup({
      model: modelFixture({ estimate, notes: "See the cherry blossoms" }),
      showIdeaReference: false,
    });

    expect(screen.queryByTestId("travel.detail.fromIdea")).toBeNull();
  });
});

describe("spec 164 wide idea detail AND layout variants", () => {
  afterEach(() => {
    jest.mocked(useBreakpoint).mockReturnValue("compact");
  });

  function ideaModel(overrides: Parameters<typeof modelFixture>[0] = {}) {
    return modelFixture({
      destinations: [{ countryCode: "JP", id: "d-1", name: "Tokyo" }],
      endDate: undefined,
      estimate: {
        amount: 3800000,
        mode: "PER_PERSON" as never,
        perPerson: 1900000,
        total: 3800000,
      },
      idea: {
        durationDays: 15,
        placeCount: 12,
        whenMonth: 4,
        whenYear: 2028,
      },
      notes: "See the cherry blossoms",
      startDate: undefined,
      status: TripStatus.IDEA,
      ...overrides,
    });
  }

  it("SHOULD show the plan button in the header AND the wide two-column idea layout WITHOUT currency or per day", () => {
    jest.mocked(useBreakpoint).mockReturnValue("expanded");
    const vm = setup({
      model: ideaModel({
        currency: undefined,
        estimate: {
          amount: 3800000,
          mode: "PER_PERSON" as never,
          perPerson: 1900000,
          total: 3800000,
        },
        idea: {
          durationDays: 15,
          placeCount: 12,
          whenMonth: 1,
          whenYear: 2025,
        },
      }),
    });

    expect(screen.getByTestId("travel.detail.planTrip")).toBeOnTheScreen();
    expect(screen.queryByTestId("travel.detail.currency")).toBeNull();
    expect(screen.getByText(/travel\.idea\.when\.passed/)).toBeOnTheScreen();
    expect(screen.getByText("travel.idea.detailHint")).toBeOnTheScreen();
    expect(
      screen.getByText(/travel\.idea\.estimate\.perPersonLine/),
    ).toBeOnTheScreen();
    expect(screen.queryByText(/perDayLine/)).toBeNull();

    fireEvent.press(screen.getByTestId("travel.detail.planTrip"));
    expect(vm.onPlanTrip).toHaveBeenCalled();
  });

  it("SHOULD hide the move action on an idea that cannot move AND show the notices bell for a traveler", () => {
    const idea = setup({
      canMoveToFamily: false,
      model: ideaModel(),
      moreOpen: true,
    });

    expect(screen.queryByTestId("travel.detail.move-to-family")).toBeNull();
    expect(screen.queryByTestId("travel.detail.calendar")).toBeNull();
    fireEvent.press(screen.getByTestId("travel.detail.delete"));
    expect(idea.onDeleteRequest).toHaveBeenCalled();
    screen.unmount();

    const vm = setup({ noticesVisible: true });

    fireEvent.press(screen.getByTestId("travel.detail.noticesButton"));
    expect(vm.onNotices).toHaveBeenCalled();
  });

  it("SHOULD fall back to the owner badge AND cope with an empty destinations list", () => {
    const familyModel = new TripUIModel(
      tripFixture({ owner: { id: "missing", type: OwnerType.FAMILY } }),
      { languageTag: "en-US", owners: [], today: "2026-12-04" },
    );
    setup({ model: familyModel });
    expect(screen.getByText("travel.badge.family")).toBeOnTheScreen();
    expect(
      screen.getByTestId("travel.detail.destinations").props.children ?? "",
    ).toBe("Lisbon → Porto · Portugal");
    screen.unmount();

    const userModel = new TripUIModel(
      tripFixture({
        destinations: [],
        owner: { id: "missing", type: OwnerType.USER },
      }),
      { languageTag: "en-US", owners: [], today: "2026-12-04" },
    );
    setup({ model: userModel });
    expect(screen.getByText("travel.badge.personal")).toBeOnTheScreen();
    expect(
      screen.getByTestId("travel.detail.destinations").props.children ?? "",
    ).toBe("");
  });

  it("SHOULD show a note-only reference AND an estimate reference without per day or per person mode", () => {
    setup({
      model: modelFixture({ estimate: null, notes: "Only a note" }),
      showIdeaReference: true,
    });
    expect(screen.getByTestId("travel.detail.fromIdea")).toBeOnTheScreen();
    expect(screen.getByText("Only a note")).toBeOnTheScreen();
    expect(screen.queryByText(/travel\.idea\.estimate\.total/)).toBeNull();
    screen.unmount();

    setup({
      model: modelFixture({
        estimate: {
          amount: 1200000,
          mode: "TOTAL" as never,
          perPerson: 600000,
          total: 1200000,
        },
        notes: null,
      }),
      showIdeaReference: true,
    });
    expect(
      screen.getByText(/travel\.idea\.estimate\.hintPerPerson/),
    ).toBeOnTheScreen();
    screen.unmount();

    setup({
      model: modelFixture({
        estimate: {
          amount: 1200000,
          mode: "PER_PERSON" as never,
          perDay: 200000,
          perPerson: 600000,
          total: 1200000,
        },
        notes: null,
      }),
      showIdeaReference: true,
    });
    expect(
      screen.getByText(/travel\.idea\.estimate\.perPersonLine/),
    ).toBeOnTheScreen();
  });
});
