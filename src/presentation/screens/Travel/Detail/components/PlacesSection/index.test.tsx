import { fireEvent, render, screen } from "@tests";

import {
  placeFixture,
  placesPageFixture,
  tripFixture,
} from "../../../mocks/fixtures";
import travelTestIds from "../../../testIds";
import PlacesSection from "./";
import usePlacesSectionViewModel from "./usePlacesSectionViewModel";

jest.mock("./usePlacesSectionViewModel");

const ids = travelTestIds.detail.places;
const page = placesPageFixture();

function setup(overrides: Record<string, unknown> = {}) {
  const vm = {
    canWrite: true,
    counts: page.counts,
    errorKey: undefined,
    isEmpty: false,
    isLoading: false,
    onAdd: jest.fn(),
    onRetry: jest.fn(),
    onSeeAll: jest.fn(),
    rows: [
      {
        category: page.categories[0],
        destination: "Porto",
        place: page.items[0],
      },
      { category: undefined, destination: undefined, place: page.items[1] },
      {
        category: undefined,
        destination: undefined,
        place: placeFixture({ id: "p9", name: "Mercado" }),
      },
    ],
    ...overrides,
  };

  jest.mocked(usePlacesSectionViewModel).mockReturnValue(vm as never);
  render(<PlacesSection canWrite trip={tripFixture()} />);

  return vm;
}

beforeEach(() => jest.clearAllMocks());

describe("PlacesSection (spec 149)", () => {
  it("SHOULD show the counts, the rows with a priority badge or the visit AND the buttons", () => {
    const vm = setup();

    expect(screen.getByText(/travel\.places\.detailCounts/)).toBeTruthy();
    expect(screen.getByText("Livraria Lello")).toBeTruthy();
    expect(screen.getByText("Porto · Food")).toBeTruthy();
    expect(screen.getByText("travel.places.priority.MUST")).toBeTruthy();
    expect(screen.getByText("✓ travel.places.visit ★★★★")).toBeTruthy();
    fireEvent.press(screen.getByTestId(ids.add));
    fireEvent.press(screen.getByTestId(ids.seeAll));
    fireEvent.press(screen.getByTestId(ids.row(0)));
    expect(vm.onAdd).toHaveBeenCalled();
    expect(vm.onSeeAll).toHaveBeenCalledTimes(2);
  });

  it("SHOULD have no add button WHEN it is read only", () => {
    setup({ canWrite: false });

    expect(screen.queryByTestId(ids.add)).toBeNull();
  });

  it("SHOULD show the empty invitation, the error with a retry AND the loading", () => {
    const vm = setup({
      canWrite: true,
      counts: { must: 0, total: 0, visited: 0 },
      isEmpty: true,
      rows: [],
    });

    expect(screen.getByText("travel.places.empty.detail")).toBeTruthy();
    fireEvent.press(screen.getByText("travel.places.addShort"));
    expect(vm.onAdd).toHaveBeenCalled();
  });

  it("SHOULD show the error with a retry", () => {
    const vm = setup({ errorKey: "travel.places.error", rows: [] });

    fireEvent.press(screen.getByText("travel.places.retry"));
    expect(vm.onRetry).toHaveBeenCalled();
  });

  it("SHOULD show a skeleton while loading", () => {
    setup({ isLoading: true, rows: [] });

    expect(screen.queryByTestId(ids.row(0))).toBeNull();
  });
});
