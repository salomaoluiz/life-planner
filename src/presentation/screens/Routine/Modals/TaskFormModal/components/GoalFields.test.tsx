import { fireEvent, render, screen } from "@tests";

import routineTestIds from "@screens/Routine/testIds";

import GoalFields, { GoalFieldsProps } from "./GoalFields";

const ids = routineTestIds.taskForm;

function setup(props: Partial<GoalFieldsProps> = {}) {
  const handlers = {
    onAmountChange: jest.fn(),
    onStepChange: jest.fn(),
    onToggle: jest.fn(),
    onUnitChange: jest.fn(),
    onUnitLabelChange: jest.fn(),
  };

  render(
    <GoalFields
      amount="8"
      amountError={null}
      changeHint={false}
      compact={false}
      labelError={false}
      personalOnly={false}
      step="1"
      stepError={null}
      unit="GLASSES"
      unitChanged={false}
      unitLabel=""
      value
      {...handlers}
      {...props}
    />,
  );

  return handlers;
}

describe("GoalFields", () => {
  it("SHOULD show no field WHEN the switch is off", () => {
    setup({ value: false });

    expect(screen.queryByTestId(ids.goalAmount)).toBeNull();
    expect(screen.getByTestId(ids.goalSwitch)).toBeOnTheScreen();
  });

  it("SHOULD report the typed amount AND step AND a picked unit", () => {
    const handlers = setup();

    fireEvent.changeText(screen.getByTestId(ids.goalAmount), "10");
    fireEvent.changeText(screen.getByTestId(ids.goalStep), "2");
    fireEvent.press(screen.getByTestId(ids.goalUnit("KM")));

    expect(handlers.onAmountChange).toHaveBeenCalledWith("10");
    expect(handlers.onStepChange).toHaveBeenCalledWith("2");
    expect(handlers.onUnitChange).toHaveBeenCalledWith("KM");
  });

  it("SHOULD show the whole-number error of the unit inline", () => {
    setup({ amount: "1.5", amountError: "SCALE" });

    expect(screen.getByText(/integerOnly/)).toBeOnTheScreen();
  });

  it("SHOULD ask the name of a custom unit", () => {
    const handlers = setup({ unit: "CUSTOM" });

    fireEvent.changeText(screen.getByTestId(ids.goalUnitLabel), "laps");

    expect(handlers.onUnitLabelChange).toHaveBeenCalledWith("laps");
  });

  it("SHOULD say the change applies from today AND that past days keep the old unit", () => {
    setup({ changeHint: true, unitChanged: true });

    const hint = screen.getByTestId(ids.goalChangeHint);

    expect(hint).toBeOnTheScreen();
    expect(hint.props.children).toEqual(expect.stringMatching(/unit|unidade/i));
  });

  it("SHOULD keep the switch off AND say why in a family routine", () => {
    setup({ personalOnly: true, value: false });

    expect(screen.getAllByText(/personalOnly/).length).toBeGreaterThan(0);
  });
});
