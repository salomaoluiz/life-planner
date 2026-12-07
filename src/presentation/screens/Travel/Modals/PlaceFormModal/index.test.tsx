import { fireEvent, render, screen } from "@tests";

import { placeCategoriesFixture, tripFixture } from "../../mocks/fixtures";
import travelTestIds from "../../testIds";
import PlaceFormModal from "./";
import { PlaceFormVM, usePlaceFormViewModel } from "./hooks";

jest.mock("./hooks");

const ids = travelTestIds.placeForm;
const pickerIds = travelTestIds.categoryPicker;
const data = placeCategoriesFixture();
const trip = tripFixture();

function setup(overrides: Partial<PlaceFormVM> = {}) {
  const vm = {
    address: "",
    approxBrl: undefined,
    attempted: false,
    categories: [data.items[0]],
    categoryQuery: "",
    choice: { kind: "none" },
    confirmingDelete: false,
    cost: 0,
    currency: "BRL",
    currencyOptions: ["BRL", "EUR"],
    destinationId: undefined,
    destinations: trip.destinations,
    failureKey: undefined,
    hours: "",
    isCreatingCategory: false,
    isEditing: false,
    isLoading: false,
    isNotFound: false,
    isRemoving: false,
    isSaving: false,
    languageTag: "en-US",
    linkHint: undefined,
    mapsUrl: "",
    name: "",
    nameError: false,
    notes: "",
    onAddressChange: jest.fn(),
    onCategoryQueryChange: jest.fn(),
    onClose: jest.fn(),
    onCostChange: jest.fn(),
    onCreateCategory: jest.fn(),
    onCurrencyChange: jest.fn(),
    onDeleteCancel: jest.fn(),
    onDeleteConfirm: jest.fn(),
    onDeleteRequest: jest.fn(),
    onDestinationChange: jest.fn(),
    onExtraToggle: jest.fn(),
    onHoursChange: jest.fn(),
    onMapsUrlChange: jest.fn(),
    onNameChange: jest.fn(),
    onNotesChange: jest.fn(),
    onPickCategory: jest.fn(),
    onPickerToggle: jest.fn(),
    onPriorityChange: jest.fn(),
    onSave: jest.fn(),
    pickerOpen: false,
    priority: "WANT",
    selectedCategory: undefined,
    selectedSuggestion: undefined,
    showExtra: false,
    suggestions: data.suggestions,
    tripName: "Portugal trip",
    ...overrides,
  } as unknown as PlaceFormVM;

  jest.mocked(usePlaceFormViewModel).mockReturnValue(vm);
  render(<PlaceFormModal />);

  return vm;
}

beforeEach(() => jest.clearAllMocks());

describe("PlaceFormModal (spec 149)", () => {
  it("SHOULD edit the fields, save AND cancel", () => {
    const vm = setup({ showExtra: true });

    fireEvent.changeText(
      screen.getByTestId(ids.mapsUrl),
      "https://maps.app.goo.gl/x",
    );
    fireEvent.changeText(screen.getByTestId(ids.name), "Lello");
    fireEvent.changeText(screen.getByTestId(ids.hours), "9-19");
    fireEvent.changeText(screen.getByTestId(ids.address), "Rua A");
    fireEvent.changeText(screen.getByTestId(ids.notes), "n");
    fireEvent.press(screen.getByTestId("travel.placeForm.priority-MUST"));
    fireEvent.press(screen.getByTestId(`${ids.costCurrency}-EUR`));
    fireEvent.press(screen.getByTestId(ids.save));
    fireEvent.press(screen.getByTestId(ids.cancel));

    expect(vm.onMapsUrlChange).toHaveBeenCalled();
    expect(vm.onNameChange).toHaveBeenCalledWith("Lello");
    expect(vm.onHoursChange).toHaveBeenCalledWith("9-19");
    expect(vm.onAddressChange).toHaveBeenCalledWith("Rua A");
    expect(vm.onNotesChange).toHaveBeenCalledWith("n");
    expect(vm.onPriorityChange).toHaveBeenCalledWith("MUST");
    expect(vm.onCurrencyChange).toHaveBeenCalledWith("EUR");
    expect(vm.onSave).toHaveBeenCalled();
    expect(vm.onClose).toHaveBeenCalled();
  });

  it("SHOULD keep the address and the note behind a button on the phone", () => {
    const vm = setup({ showExtra: false });

    expect(screen.queryByTestId(ids.address)).toBeNull();
    fireEvent.press(screen.getByText("+ travel.placeForm.addressAndNote"));
    expect(vm.onExtraToggle).toHaveBeenCalled();
  });

  it("SHOULD say where the name came from AND the error of a missing name", () => {
    setup({ linkHint: "filled", nameError: true });

    expect(screen.getByText("travel.placeForm.nameFromLink")).toBeTruthy();
    expect(screen.getByText("travel.placeForm.nameRequired")).toBeTruthy();
  });

  it("SHOULD hint a short link", () => {
    setup({ linkHint: "short" });

    expect(screen.getByText("travel.placeForm.shortLink")).toBeTruthy();
  });

  it("SHOULD open the category picker, pick one, a suggestion AND no category", () => {
    const vm = setup({ pickerOpen: true });

    fireEvent.press(screen.getByTestId(ids.category));
    expect(vm.onPickerToggle).toHaveBeenCalled();
    fireEvent.press(screen.getByTestId(pickerIds.item(0)));
    expect(vm.onPickCategory).toHaveBeenCalledWith({
      id: "cat-1",
      kind: "existing",
    });
    fireEvent.press(screen.getByTestId(pickerIds.suggestion("BEACH")));
    expect(vm.onPickCategory).toHaveBeenCalledWith({
      key: "BEACH",
      kind: "suggestion",
    });
    fireEvent.press(screen.getByText("travel.categoryPicker.none"));
    expect(vm.onPickCategory).toHaveBeenCalledWith({ kind: "none" });
    fireEvent.changeText(screen.getByTestId(pickerIds.search), "wine");
    expect(vm.onCategoryQueryChange).toHaveBeenCalledWith("wine");
  });

  it("SHOULD offer to create the typed category", () => {
    const vm = setup({ categoryQuery: "Wine bars", pickerOpen: true });

    fireEvent.press(screen.getByTestId(pickerIds.new));
    expect(vm.onCreateCategory).toHaveBeenCalled();
  });

  it("SHOULD show the chosen category or suggestion on the field", () => {
    setup({ selectedCategory: { ...data.items[0] } });
    expect(screen.getByText("Food")).toBeTruthy();
  });

  it("SHOULD show the chosen suggestion on the field", () => {
    setup({ selectedSuggestion: data.suggestions[0] });
    expect(screen.getByText("travel.categoryPreset.BEACH")).toBeTruthy();
  });

  it("SHOULD show the approximate BRL value of a foreign cost", () => {
    setup({ approxBrl: 9000, cost: 1500, currency: "EUR" });

    expect(screen.getByText(/travel\.placeForm\.costApprox/)).toBeTruthy();
  });

  it("SHOULD hide the destination field for a trip without ids AND the currency switch without a trip currency", () => {
    setup({ currencyOptions: [], destinations: [] });

    expect(screen.queryByTestId(ids.destination)).toBeNull();
    expect(screen.queryByTestId(ids.costCurrency)).toBeNull();
  });

  it("SHOULD show the delete action of an edit AND confirm it", () => {
    const vm = setup({
      confirmingDelete: true,
      isEditing: true,
      name: "Lello",
    });

    fireEvent.press(screen.getByTestId(ids.delete));
    expect(vm.onDeleteRequest).toHaveBeenCalled();
    expect(screen.getByText(/travel\.places\.delete\.confirm/)).toBeTruthy();
    expect(screen.getByText("travel.placeForm.titleEdit")).toBeTruthy();
  });

  it("SHOULD show the server failure, the not found AND the loading", () => {
    setup({ failureKey: "travel.placeForm.errors.MAPS_URL_INVALID" });
    expect(screen.getByTestId(ids.error)).toBeTruthy();
  });

  it("SHOULD show a skeleton while loading", () => {
    setup({ isLoading: true });
    expect(screen.queryByTestId(ids.name)).toBeNull();
  });

  it("SHOULD say the place was not found", () => {
    setup({ isNotFound: true });
    expect(screen.getByText("travel.places.error")).toBeTruthy();
  });
});
