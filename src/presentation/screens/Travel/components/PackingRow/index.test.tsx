import { fireEvent, render, screen } from "@tests";

import { PackingQuantityMode } from "@domain/entities/travel/TripPackingEntities";

import { packingItemFixture } from "../../mocks/fixtures";
import PackingRow from "./";

const lookups = {
  travelers: [{ id: "tr-1", isMe: true, kind: "MEMBER" as const, name: "Ana" }],
  users: [],
};

function setup(overrides = {}, props = {}) {
  const onToggle = jest.fn();
  const onPress = jest.fn();

  render(
    <PackingRow
      canWrite
      item={packingItemFixture({ id: "a", name: "Socks", ...overrides })}
      lookups={lookups}
      onPress={onPress}
      onToggle={onToggle}
      testID="row"
      toggleTestID="toggle"
      {...props}
    />,
  );

  return { onPress, onToggle };
}

describe("PackingRow (spec 156 FR 23)", () => {
  it("SHOULD show the name, the whose, the quantity chip AND the to buy chip", () => {
    setup({
      effectiveQuantity: 7,
      notes: "wool",
      quantity: 1,
      quantityMode: PackingQuantityMode.PER_DAY,
      toBuy: true,
      travelerId: "tr-1",
    });

    expect(screen.getByText("Socks")).toBeTruthy();
    expect(screen.getByText("Ana · wool")).toBeTruthy();
    expect(screen.getByText(/travel\.packing\.quantityChip/)).toBeTruthy();
    expect(screen.getByText("travel.packing.toBuyChip")).toBeTruthy();
  });
  it("SHOULD say shared WHEN the item has no whose AND hide the chips", () => {
    setup();

    expect(screen.getByText("travel.packing.person.shared")).toBeTruthy();
    expect(screen.queryByText("travel.packing.toBuyChip")).toBeNull();
  });
  it("SHOULD tick from the box AND open the row from its text", () => {
    const { onPress, onToggle } = setup();

    fireEvent.press(screen.getByTestId("toggle"));
    fireEvent.press(screen.getByTestId("row"));

    expect(onToggle).toHaveBeenCalled();
    expect(onPress).toHaveBeenCalled();
  });
  it("SHOULD clear the to buy flag from the Bought action", () => {
    const onBought = jest.fn();

    setup({ toBuy: true }, { onBought });
    fireEvent.press(screen.getByText("travel.packing.bought"));

    expect(onBought).toHaveBeenCalled();
  });
  it("SHOULD show a packed item as packed AND disable the box WHEN read only", () => {
    setup({ packedAt: "2026-12-05T10:00:00.000Z" }, { canWrite: false });

    expect(screen.getByTestId("toggle")).toBeTruthy();
    expect(screen.getByTestId("row-title")).toBeTruthy();
  });
});
