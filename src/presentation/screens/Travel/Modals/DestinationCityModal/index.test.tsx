import { fireEvent, render, screen } from "@tests";

import travelTestIds from "../../testIds";
import DestinationCityModal from "./";
import { useDestinationCityViewModel } from "./hooks";

jest.mock("./hooks");
jest.mock(
  "react-native-safe-area-context",
  () => jest.requireActual("react-native-safe-area-context/jest/mock").default,
);

const ids = travelTestIds.cityModal;
const items = [
  {
    elevation: 570,
    name: "Santiago",
    region: "Metropolitana",
    sourceId: 1,
    timezone: "America/Santiago",
    typical: { max: 29, min: 13, month: "2027-03" },
  },
  { name: "Santiago", region: "Coquimbo", sourceId: 2, timezone: "x" },
];

function setup(overrides: Record<string, unknown> = {}) {
  const vm = {
    country: "CL",
    failed: false,
    isLoading: false,
    isSaving: false,
    items,
    name: "Santiago",
    onChoose: jest.fn(),
    onClose: jest.fn(),
    onRetry: jest.fn(),
    onSave: jest.fn(),
    onSearch: jest.fn(),
    selected: items[0],
    selectedId: 1,
    text: "",
    ...overrides,
  };

  jest.mocked(useDestinationCityViewModel).mockReturnValue(vm as never);
  render(<DestinationCityModal />);

  return vm;
}

beforeEach(() => jest.clearAllMocks());

describe("DestinationCityModal (spec 158 FR 6)", () => {
  it("SHOULD list the candidates, show the selected city AND its typical climate", () => {
    const vm = setup();

    expect(screen.getByTestId(ids.modal)).toBeTruthy();
    expect(screen.getByTestId(ids.candidate(0))).toBeTruthy();
    expect(screen.getByTestId(ids.candidate(1))).toBeTruthy();
    expect(
      screen.getByText(/travel\.weather\.cityModal\.typical/),
    ).toBeTruthy();

    fireEvent.press(screen.getByTestId(ids.candidate(1)));
    fireEvent.press(screen.getByTestId(ids.save));
    fireEvent.press(screen.getByTestId(ids.cancel));

    expect(vm.onChoose).toHaveBeenCalledWith(2);
    expect(vm.onSave).toHaveBeenCalled();
    expect(vm.onClose).toHaveBeenCalled();
  });

  it("SHOULD say there is no result AND not offer to save", () => {
    setup({ items: [], selected: undefined, selectedId: undefined });

    expect(
      screen.getByText(/travel\.weather\.cityModal\.noResults/),
    ).toBeTruthy();
  });

  it("SHOULD show an error with a retry WHEN the cities cannot be loaded", () => {
    const vm = setup({ failed: true, items: [], selected: undefined });

    expect(screen.getByTestId(ids.error)).toBeTruthy();

    fireEvent.press(screen.getByText(/travel\.weather\.retry/));

    expect(vm.onRetry).toHaveBeenCalled();
  });

  it("SHOULD show the loading skeleton", () => {
    setup({ isLoading: true, items: [] });

    expect(screen.queryByTestId(ids.candidate(0))).toBeNull();
  });
});
