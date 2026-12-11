import { fireEvent, render, screen } from "@tests";

import { checklistTemplatesFixture } from "../../mocks/fixtures";
import travelTestIds from "../../testIds";
import ChecklistApplyModal from "./";
import { ChecklistApplyVM, useChecklistApplyViewModel } from "./hooks";

jest.mock("./hooks");
jest.mock(
  "react-native-safe-area-context",
  () => jest.requireActual("react-native-safe-area-context/jest/mock").default,
);

const ids = travelTestIds.checklistApply;
const templates = checklistTemplatesFixture();

function setup(overrides: Partial<ChecklistApplyVM> = {}) {
  const vm = {
    canStartEmpty: true,
    failureKey: undefined,
    isApplying: false,
    isLoading: false,
    isSelected: (key: string) => key === "preset:INTERNATIONAL",
    mine: templates.items,
    onApply: jest.fn(),
    onClose: jest.fn(),
    onToggle: jest.fn(),
    presets: templates.presets,
    preview: {
      created: 11,
      more: 2,
      rows: [{ date: "Feb 3, 2027", title: "Bank" }, { title: "Keys" }],
      skipped: 1,
    },
    result: undefined,
    selectedCount: 1,
    suggested: "INTERNATIONAL",
    travelerCount: 2,
    ...overrides,
  } as unknown as ChecklistApplyVM;

  jest.mocked(useChecklistApplyViewModel).mockReturnValue(vm);
  render(<ChecklistApplyModal />);

  return vm;
}

beforeEach(() => jest.clearAllMocks());

describe("ChecklistApplyModal (spec 155 section 8)", () => {
  it("SHOULD show the presets, the suggestion, my templates AND the preview", () => {
    setup();

    expect(screen.getByText("travel.checklistApply.title")).toBeTruthy();
    expect(
      screen.getByText("travel.checklistApply.suggestedAbroad"),
    ).toBeTruthy();
    expect(screen.getByText("Europe with kids (3)")).toBeTruthy();
    expect(screen.getByText(/travel\.checklistApply\.willCreate/)).toBeTruthy();
    expect(screen.getByText("Bank · Feb 3, 2027")).toBeTruthy();
    expect(screen.getByText(/travel\.checklistApply\.more/)).toBeTruthy();
    expect(screen.getByText(/travel\.checklistApply\.skipped/)).toBeTruthy();
  });
  it("SHOULD pick a preset AND a template, apply AND start empty", () => {
    const vm = setup();

    fireEvent.press(screen.getByTestId(ids.preset("DOMESTIC")));
    fireEvent.press(screen.getByTestId(ids.template(0)));
    fireEvent.press(screen.getByTestId(ids.confirm));
    fireEvent.press(screen.getByTestId(ids.empty));

    expect(vm.onToggle).toHaveBeenCalledWith("preset:DOMESTIC");
    expect(vm.onToggle).toHaveBeenCalledWith("template:tp-1");
    expect(vm.onApply).toHaveBeenCalled();
    expect(vm.onClose).toHaveBeenCalled();
  });
  it("SHOULD say there are no templates, show the error AND the toast of the result", () => {
    setup({
      failureKey: "travel.checklistApply.error" as never,
      mine: [],
      result: {
        created: 3,
        items: [],
        lookups: { travelers: [], users: [] },
        skipped: 1,
      },
    });

    expect(screen.getByText("travel.checklistApply.noTemplates")).toBeTruthy();
    expect(screen.getByText("travel.checklistApply.error")).toBeTruthy();
    expect(screen.getByText(/travel\.checklistApply\.done/)).toBeTruthy();
  });
  it("SHOULD show the loading state AND hide 'Start empty' WHEN there are items", () => {
    setup({ canStartEmpty: false, isLoading: true });

    expect(screen.queryByTestId(ids.empty)).toBeNull();
  });
});
