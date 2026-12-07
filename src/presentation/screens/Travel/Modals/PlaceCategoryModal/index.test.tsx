import { fireEvent, render, screen } from "@tests";

import travelTestIds from "../../testIds";
import PlaceCategoryModal from "./";
import { PlaceCategoryVM, usePlaceCategoryViewModel } from "./hooks";

jest.mock("./hooks");

const ids = travelTestIds.placeCategories.editor;

function setup(overrides: Partial<PlaceCategoryVM> = {}) {
  const vm = {
    failureKey: undefined,
    icon: "food",
    icons: ["food", "beach"],
    isEditing: false,
    isLoading: false,
    isSaving: false,
    name: "Wine",
    nameError: false,
    onClose: jest.fn(),
    onIconChange: jest.fn(),
    onNameChange: jest.fn(),
    onSave: jest.fn(),
    onSwatchChange: jest.fn(),
    swatch: "tone-food",
    swatches: ["tone-food", "tone-tour"],
    ...overrides,
  } as unknown as PlaceCategoryVM;

  jest.mocked(usePlaceCategoryViewModel).mockReturnValue(vm);
  render(<PlaceCategoryModal />);

  return vm;
}

beforeEach(() => jest.clearAllMocks());

describe("PlaceCategoryModal (spec 149)", () => {
  it("SHOULD type the name, save AND cancel", () => {
    const vm = setup();

    fireEvent.changeText(screen.getByTestId(ids.name), "Wine bars");
    fireEvent.press(screen.getByTestId(ids.save));
    fireEvent.press(screen.getByTestId(ids.cancel));

    expect(vm.onNameChange).toHaveBeenCalledWith("Wine bars");
    expect(vm.onSave).toHaveBeenCalled();
    expect(vm.onClose).toHaveBeenCalled();
  });

  it("SHOULD show the edit title, the name error AND the server failure", () => {
    setup({
      failureKey: "travel.placeCategories.nameInUse",
      isEditing: true,
      nameError: true,
    });

    expect(
      screen.getByText("travel.placeCategories.form.titleEdit"),
    ).toBeTruthy();
    expect(screen.getByText("travel.placeCategories.nameInUse")).toBeTruthy();
    expect(screen.getByText("travel.placeForm.nameRequired")).toBeTruthy();
  });

  it("SHOULD show a skeleton while the category loads", () => {
    setup({ isLoading: true });

    expect(screen.queryByTestId(ids.name)).toBeNull();
  });
});
