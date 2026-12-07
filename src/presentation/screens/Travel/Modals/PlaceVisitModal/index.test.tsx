import { fireEvent, render, screen } from "@tests";

import travelTestIds from "../../testIds";
import PlaceVisitModal from "./";
import { PlaceVisitVM, usePlaceVisitViewModel } from "./hooks";

jest.mock("./hooks");

const ids = travelTestIds.visit;

function setup(overrides: Partial<PlaceVisitVM> = {}) {
  const vm = {
    date: new Date(2027, 3, 26, 12),
    failed: false,
    isSaving: false,
    name: "Livraria Lello",
    onClose: jest.fn(),
    onDateChange: jest.fn(),
    onRatingPress: jest.fn(),
    onRecommendChange: jest.fn(),
    onSave: jest.fn(),
    rating: 3,
    recommend: "none",
    ...overrides,
  } as unknown as PlaceVisitVM;

  jest.mocked(usePlaceVisitViewModel).mockReturnValue(vm);
  render(<PlaceVisitModal />);

  return vm;
}

beforeEach(() => jest.clearAllMocks());

describe("PlaceVisitModal (spec 149)", () => {
  it("SHOULD press the stars, choose the recommendation, save AND cancel", () => {
    const vm = setup();

    fireEvent.press(screen.getByTestId(ids.star(5)));
    fireEvent.press(screen.getByTestId(`${ids.recommend}-yes`));
    fireEvent.press(screen.getByTestId(ids.save));
    fireEvent.press(screen.getByTestId(ids.cancel));

    expect(vm.onRatingPress).toHaveBeenCalledWith(5);
    expect(vm.onRecommendChange).toHaveBeenCalledWith("yes");
    expect(vm.onSave).toHaveBeenCalled();
    expect(vm.onClose).toHaveBeenCalled();
  });

  it("SHOULD label every star for screen readers AND show a failure", () => {
    setup({ failed: true });

    expect(screen.getByTestId(ids.star(1)).props.accessibilityLabel).toContain(
      "travel.visit.stars",
    );
    expect(screen.getByTestId(ids.error)).toBeTruthy();
  });

  it("SHOULD not show a failure by default", () => {
    setup({ rating: undefined });

    expect(screen.queryByTestId(ids.error)).toBeNull();
  });
});
