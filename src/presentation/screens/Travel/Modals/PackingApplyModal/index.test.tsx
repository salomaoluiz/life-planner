import { fireEvent, render, screen } from "@tests";

import { packingFixture, packingTemplatesFixture } from "../../mocks/fixtures";
import travelTestIds from "../../testIds";
import PackingApplyModal from "./";
import { PackingApplyVM, usePackingApplyViewModel } from "./hooks";

jest.mock("./hooks");
jest.mock(
  "react-native-safe-area-context",
  () => jest.requireActual("react-native-safe-area-context/jest/mock").default,
);

const ids = travelTestIds.packingApply;
const templates = packingTemplatesFixture();

function setup(overrides: Partial<PackingApplyVM> = {}) {
  const vm = {
    canStartEmpty: true,
    failureKey: undefined,
    isApplying: false,
    isLoading: false,
    isSelected: (key: string) => key === "preset:BASIC",
    mine: templates.items,
    onApply: jest.fn(),
    onClose: jest.fn(),
    onTarget: jest.fn(),
    onToggle: jest.fn(),
    presets: templates.presets,
    preview: {
      categories: [
        { count: 2, first: ["Socks", "Belt"], more: 1, name: "Clothes" },
      ],
      created: 2,
      skipped: 1,
    },
    selectedCount: 1,
    target: undefined,
    travelers: packingFixture().lookups?.travelers ?? [],
    ...overrides,
  } as unknown as PackingApplyVM;

  jest.mocked(usePackingApplyViewModel).mockReturnValue(vm);
  render(<PackingApplyModal />);

  return vm;
}

beforeEach(() => jest.clearAllMocks());

describe("PackingApplyModal (spec 156 section 8)", () => {
  it("SHOULD list the preset AND the own templates, the whose chips AND the preview", () => {
    setup();

    expect(screen.getByTestId(ids.preset("BASIC"))).toBeTruthy();
    expect(screen.getByTestId(ids.template(0))).toBeTruthy();
    expect(screen.getByText(/travel\.packingApply\.willCreate/)).toBeTruthy();
    expect(screen.getByText("Clothes · 2")).toBeTruthy();
    expect(screen.getByText(/travel\.packingApply\.skipped/)).toBeTruthy();
  });
  it("SHOULD pick templates AND the whose, apply AND start empty", () => {
    const vm = setup();

    fireEvent.press(screen.getByTestId(ids.preset("BASIC")));
    fireEvent.press(screen.getByTestId(ids.template(0)));
    fireEvent.press(screen.getByTestId(ids.target(0)));
    fireEvent.press(screen.getByTestId(ids.confirm));
    fireEvent.press(screen.getByTestId(ids.empty));

    expect(vm.onToggle).toHaveBeenCalledWith("preset:BASIC");
    expect(vm.onToggle).toHaveBeenCalledWith("template:pt-1");
    expect(vm.onTarget).toHaveBeenCalledWith("tr-1");
    expect(vm.onApply).toHaveBeenCalled();
    expect(vm.onClose).toHaveBeenCalled();
  });
  it("SHOULD say there are no own templates, hide Start empty AND show the failure", () => {
    setup({
      canStartEmpty: false,
      failureKey: "travel.packingApply.error" as never,
      mine: [],
      preview: { categories: [], created: 0, skipped: 0 },
    });

    expect(screen.getByText("travel.packingApply.noTemplates")).toBeTruthy();
    expect(screen.queryByTestId(ids.empty)).toBeNull();
    expect(screen.getByTestId(ids.error)).toBeTruthy();
  });
  it("SHOULD show the skeleton WHILE loading", () => {
    setup({ isLoading: true });

    expect(screen.queryByTestId(ids.preset("BASIC"))).toBeNull();
  });
});
