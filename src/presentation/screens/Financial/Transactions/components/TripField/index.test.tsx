import { fireEvent, render, screen } from "@tests";

import transactionsTestIds from "@screens/Financial/Transactions/testIds";

import TripField from "./";

function field(overrides = {}) {
  return {
    canPick: false,
    isCleared: false,
    isLocked: false,
    modeTrips: [{ id: "t1", name: "Portugal" }],
    name: "Portugal",
    onClear: jest.fn(),
    onPick: jest.fn(),
    onRestore: jest.fn(),
    restoreName: "Portugal",
    showBadge: true,
    visible: true,
    ...overrides,
  };
}

describe("TripField (spec 145 FR 5, 6)", () => {
  it("SHOULD draw nothing WHEN the field does not apply", () => {
    render(<TripField field={field({ visible: false })} />);

    expect(screen.queryByTestId(transactionsTestIds.tripField)).toBeNull();
  });

  it("SHOULD show the trip with the travel mode badge AND clear it", () => {
    const value = field();

    render(<TripField field={value} />);

    expect(screen.getByText("Portugal")).toBeOnTheScreen();
    expect(screen.getByText("financial.tripField.badge")).toBeOnTheScreen();
    expect(screen.getByText("financial.tripField.hint")).toBeOnTheScreen();

    fireEvent.press(screen.getByTestId(transactionsTestIds.tripClear));

    expect(value.onClear).toHaveBeenCalled();
  });

  it("SHOULD say No trip with a button that restores it", () => {
    const value = field({ isCleared: true });

    render(<TripField field={value} />);

    expect(screen.getByText("financial.tripField.none")).toBeOnTheScreen();

    fireEvent.press(screen.getByTestId(transactionsTestIds.tripRestore));

    expect(value.onRestore).toHaveBeenCalled();
  });

  it("SHOULD keep the chip locked, without a clear button, WHEN the form was opened from a trip", () => {
    render(<TripField field={field({ isLocked: true, showBadge: false })} />);

    expect(
      screen.getByTestId(transactionsTestIds.tripLocked),
    ).toBeOnTheScreen();
    expect(screen.queryByTestId(transactionsTestIds.tripClear)).toBeNull();
  });

  it("SHOULD offer the active trips to pick from WHEN there are two", () => {
    const value = field({
      canPick: true,
      modeTrips: [
        { id: "t1", name: "Portugal" },
        { id: "t2", name: "Serra" },
      ],
    });

    render(<TripField field={value} />);

    fireEvent.press(screen.getByText("Serra"));

    expect(value.onPick).toHaveBeenCalledWith("t2");
  });
});
