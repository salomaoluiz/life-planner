import { fireEvent, render, screen } from "@tests";

import travelTestIds from "../../testIds";
import ChecklistSaveTemplateModal from "./";
import {
  ChecklistSaveTemplateVM,
  useChecklistSaveTemplateViewModel,
} from "./hooks";

jest.mock("./hooks");
jest.mock(
  "react-native-safe-area-context",
  () => jest.requireActual("react-native-safe-area-context/jest/mock").default,
);

const ids = travelTestIds.checklistTemplate.saveAs;

function setup(overrides: Partial<ChecklistSaveTemplateVM> = {}) {
  const vm = {
    failureKey: undefined,
    isSaving: false,
    name: "Europe",
    nameError: false,
    onClose: jest.fn(),
    onNameChange: jest.fn(),
    onOwnerChange: jest.fn(),
    onSave: jest.fn(),
    options: [
      { label: "Me", value: "USER:u-1" },
      { label: "Family", value: "FAMILY:f-1" },
    ],
    owner: "USER:u-1",
    ...overrides,
  } as unknown as ChecklistSaveTemplateVM;

  jest.mocked(useChecklistSaveTemplateViewModel).mockReturnValue(vm);
  render(<ChecklistSaveTemplateModal />);

  return vm;
}

beforeEach(() => jest.clearAllMocks());

describe("ChecklistSaveTemplateModal (spec 155 FR 13)", () => {
  it("SHOULD type the name, pick the owner AND save", () => {
    const vm = setup();

    fireEvent.changeText(screen.getByTestId(ids.name), "Europe 2");
    fireEvent.press(screen.getByText("Family"));
    fireEvent.press(screen.getByTestId(ids.save));

    expect(vm.onNameChange).toHaveBeenCalledWith("Europe 2");
    expect(vm.onOwnerChange).toHaveBeenCalledWith("FAMILY:f-1");
    expect(vm.onSave).toHaveBeenCalled();
  });
  it("SHOULD hide the owner WHEN there is one AND show the errors", () => {
    setup({
      failureKey: "travel.checklistTemplate.nameInUse" as never,
      nameError: true,
      options: [{ label: "Me", value: "USER:u-1" }] as never,
    });

    expect(screen.queryByText("Family")).toBeNull();
    expect(screen.getByText("travel.checklistTemplate.nameInUse")).toBeTruthy();
    expect(
      screen.getByText("travel.checklistTemplate.nameRequired"),
    ).toBeTruthy();
  });
});
