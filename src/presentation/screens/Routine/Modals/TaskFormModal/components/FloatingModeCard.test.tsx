import { act, fireEvent, render, screen } from "@tests";

import routineTestIds from "@screens/Routine/testIds";

import FloatingModeCard, { FloatingModeCardProps } from "./FloatingModeCard";

const ids = routineTestIds.taskForm;

function setup(props: Partial<FloatingModeCardProps> = {}) {
  const handlers = {
    onLastDoneChange: jest.fn(),
    onStartChange: jest.fn(),
    onToggle: jest.fn(),
  };

  render(
    <FloatingModeCard
      compact={false}
      disabled={false}
      lastDoneBefore=""
      lastDoneError={false}
      startDate="2026-12-21"
      value={false}
      {...handlers}
      {...props}
    />,
  );

  return handlers;
}

describe("FloatingModeCard", () => {
  it("SHOULD show no date field WHEN it is disabled", () => {
    setup({ disabled: true });

    expect(screen.queryByTestId(ids.startsOn)).toBeNull();
    expect(screen.queryByTestId(ids.lastDoneBefore)).toBeNull();
  });

  it("SHOULD show Starts on AND report a picked day WHEN it is off", () => {
    const { onStartChange } = setup();

    expect(screen.getByTestId(ids.startsOn)).toBeOnTheScreen();

    const picker = screen.getByTestId(`${ids.startsOn}-picker`);

    act(() => picker.props.onConfirm({ date: new Date(2026, 11, 28) }));
    act(() => picker.props.onConfirm({ date: undefined }));

    expect(onStartChange).toHaveBeenCalledTimes(1);
    expect(onStartChange).toHaveBeenCalledWith("2026-12-28");
  });

  it("SHOULD show no field WHEN it is off on the phone", () => {
    setup({ compact: true });

    expect(screen.queryByTestId(ids.startsOn)).toBeNull();
    expect(screen.queryByTestId(ids.lastDoneBefore)).toBeNull();
  });

  it("SHOULD show the last time done AND report a picked day OR a cleared one WHEN it is on", () => {
    const { onLastDoneChange } = setup({
      lastDoneBefore: "2026-12-01",
      value: true,
    });

    fireEvent.press(screen.getByTestId(`${ids.lastDoneBefore}-clear`));

    expect(onLastDoneChange).toHaveBeenLastCalledWith("");

    act(() =>
      screen
        .getByTestId(`${ids.lastDoneBefore}-picker`)
        .props.onConfirm({ date: new Date(2026, 11, 2) }),
    );

    expect(onLastDoneChange).toHaveBeenLastCalledWith("2026-12-02");
  });

  it("SHOULD show the error AND no date WHEN it is on without a last time", () => {
    setup({ lastDoneError: true, value: true });

    expect(
      screen.getByText("routines.errors.LAST_DONE_INVALID"),
    ).toBeOnTheScreen();
  });
});
