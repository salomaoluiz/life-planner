import { fireEvent, render, screen } from "@tests";

import routineTestIds from "@screens/Routine/testIds";

import RoomFilterChips from "./RoomFilterChips";

const ids = routineTestIds.detail;
const chips = [
  { dot: null, id: "all", label: "All" },
  { dot: "#C2410C", id: "room-1", label: "Kitchen" },
];

function setup(
  props: Partial<React.ComponentProps<typeof RoomFilterChips>> = {},
) {
  const onChange = jest.fn();

  render(
    <RoomFilterChips
      chips={chips}
      compact={false}
      onChange={onChange}
      value="all"
      {...props}
    />,
  );

  return { onChange };
}

describe("RoomFilterChips", () => {
  it("SHOULD render nothing WHEN there are no chips", () => {
    setup({ chips: [] });

    expect(screen.queryByTestId(ids.roomFilter)).toBeNull();
  });

  it("SHOULD report the chip id WHEN a chip is pressed (wide)", () => {
    const { onChange } = setup();

    fireEvent.press(screen.getByText("Kitchen"));

    expect(onChange).toHaveBeenCalledWith("room-1");
  });

  it("SHOULD render the chips in a sideways scroll WHEN compact", () => {
    const { onChange } = setup({ compact: true, value: "room-1" });

    expect(screen.getByTestId(ids.roomFilter)).toBeTruthy();

    fireEvent.press(screen.getByText("All"));

    expect(onChange).toHaveBeenCalledWith("all");
  });
});
