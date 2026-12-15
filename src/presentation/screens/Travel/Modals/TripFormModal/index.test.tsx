import { fireEvent, render, screen } from "@tests";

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
    endDate: "2027-04-26",
    errors: {
      destinations: false,
      end: false,
      name: false,
      start: false,
      travelers: false,
    },
    failureKey: undefined,
    focus: undefined,
    guests: ["João"],
    guestSuggestions: [],
    guestText: "",
    icon: "airplane",
    iconOpen: false,
    isEditing: false,
    isLoading: false,
    isNotFound: false,
    isSaving: false,
    languageTag: "en-US",
    memberChips: [{ label: "", selected: true, userId: "u-1" }],
    name: "Portugal",
    onAddDestination: jest.fn(),
    onAddGuest: jest.fn(),
    onChangeCity: jest.fn(),
    onClose: jest.fn(),
    onColorChange: jest.fn(),
    onCurrencyChange: jest.fn(),
    onDestinationMove: jest.fn(),
    onDestinationRemove: jest.fn(),
    onDraftChange: jest.fn(),
    onEndChange: jest.fn(),
    onGuestRemove: jest.fn(),
    onGuestTextChange: jest.fn(),
    onIconClose: jest.fn(),
    onIconOpen: jest.fn(),
    onIconSelect: jest.fn(),
    onMemberToggle: jest.fn(),
    onNameChange: jest.fn(),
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
    ownerId: "u-1",
    ownerOptions: [
      { id: "u-1", isUser: true, name: "Ana" },
      { id: "f-1", isUser: false, name: "Family Neto" },
    ],
    plan: { kind: "none" },
    selfId: "u-1",
    settlementBlocked: false,
    shiftTogether: true,
    showOwner: true,
    startDate: "2027-04-12",
    triedSave: false,
    valid: true,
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
        end: true,
        name: true,
        start: true,
        travelers: true,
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
