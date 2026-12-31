import { fireEvent, render, screen } from "@tests";

import routineTestIds from "@screens/Routine/testIds";

import RoomField, { RoomFieldProps } from "./RoomField";

const ids = routineTestIds.taskForm;
const choices = [
  { id: null, label: "No room", swatch: null },
  { id: "room-1", label: "Kitchen", swatch: "#C2410C" },
];

function setup(props: Partial<RoomFieldProps> = {}) {
  const handlers = { onChange: jest.fn(), onManage: jest.fn() };

  render(
    <RoomField
      choices={choices}
      phone={false}
      value={null}
      {...handlers}
      {...props}
    />,
  );

  return handlers;
}

describe("RoomField", () => {
  it("SHOULD pick a room OR no room from the chips AND open Manage rooms", () => {
    const { onChange, onManage } = setup({ value: "room-1" });

    fireEvent.press(screen.getByTestId(ids.roomOption("room-1")));
    fireEvent.press(screen.getByTestId(ids.roomOption("NONE")));
    fireEvent.press(screen.getByTestId(ids.manageRooms));

    expect(onChange).toHaveBeenNthCalledWith(1, "room-1");
    expect(onChange).toHaveBeenNthCalledWith(2, null);
    expect(onManage).toHaveBeenCalled();
  });

  it("SHOULD pick a room OR no room from the picker on the phone", () => {
    const { onChange } = setup({ phone: true, value: "room-1" });

    fireEvent.press(screen.getByTestId(ids.room));
    fireEvent.press(screen.getByTestId(`${ids.room}-option-NONE`));

    expect(onChange).toHaveBeenLastCalledWith(null);

    fireEvent.press(screen.getByTestId(ids.room));
    fireEvent.press(screen.getByTestId(`${ids.room}-option-room-1`));

    expect(onChange).toHaveBeenLastCalledWith("room-1");
  });

  it("SHOULD show No room as chosen on the phone WHEN no room is set", () => {
    setup({ phone: true });

    expect(screen.getByText("No room")).toBeOnTheScreen();
  });
});
