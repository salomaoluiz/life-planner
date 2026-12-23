import { fireEvent, render, screen } from "@tests";

import RotationFields, { RotationFieldsProps } from "./RotationFields";

function setup(overrides: Partial<RotationFieldsProps> = {}) {
  const props: RotationFieldsProps = {
    candidates: [{ name: "Cris", userId: "u-3" }],
    compact: false,
    error: false,
    members: [
      { isStart: true, name: "Ana", userId: "u-1" },
      { isStart: false, name: "Bia", userId: "u-2" },
    ],
    onAdd: jest.fn(),
    onOrderChange: jest.fn(),
    onRemove: jest.fn(),
    onStartChange: jest.fn(),
    onUnitChange: jest.fn(),
    startId: "u-1",
    startOptions: [
      { label: "Ana on Mon 21 Dec", value: "u-1" },
      { label: "Bia on Mon 21 Dec", value: "u-2" },
    ],
    unit: "OCCURRENCE",
    unitOptions: ["OCCURRENCE", "WEEK", "MONTH"],
    ...overrides,
  };

  render(<RotationFields {...props} />);

  return props;
}

it("SHOULD show the unit chips with the hint of the selected unit", () => {
  const props = setup();

  expect(
    screen.getByText("routines.tasks.form.rotation.hint.OCCURRENCE"),
  ).toBeOnTheScreen();

  fireEvent.press(screen.getByTestId("routines.taskForm.rotation.unit.WEEK"));

  expect(props.onUnitChange).toHaveBeenCalledWith("WEEK");
});

it("SHOULD show the ordered members, mark who starts AND reorder, remove AND add", () => {
  const props = setup();

  expect(
    screen.getAllByText("routines.tasks.form.rotation.starts"),
  ).toHaveLength(1);
  expect(screen.getAllByLabelText(/rotation.moveUp/)).toHaveLength(2);

  fireEvent.press(
    screen.getByTestId("routines.taskForm.rotation.member.u-1.down"),
  );
  fireEvent.press(
    screen.getByTestId("routines.taskForm.rotation.member.u-2.remove"),
  );
  fireEvent.press(screen.getByTestId("routines.taskForm.rotation.add.u-3"));

  expect(props.onOrderChange).toHaveBeenCalledWith(["u-2", "u-1"]);
  expect(props.onRemove).toHaveBeenCalledWith("u-2");
  expect(props.onAdd).toHaveBeenCalledWith("u-3");
});

it("SHOULD hide the arrows on the phone AND hide the add chips WHEN everyone is in", () => {
  setup({ candidates: [], compact: true });

  expect(
    screen.queryByTestId("routines.taskForm.rotation.member.u-1.down"),
  ).toBeNull();
  expect(screen.queryByTestId("routines.taskForm.rotation.add.u-3")).toBeNull();
  expect(
    screen.getByTestId("routines.taskForm.rotation.member.u-1.remove"),
  ).toBeOnTheScreen();
});

it("SHOULD show the inline error WHEN invalid AND the start select with the options", () => {
  setup({ error: true });

  expect(
    screen.getByTestId("routines.taskForm.rotation.error"),
  ).toBeOnTheScreen();
  expect(
    screen.getByTestId("routines.taskForm.rotation.start"),
  ).toBeOnTheScreen();
});

it("SHOULD NOT show the start select WHEN there is nobody to start", () => {
  setup({ members: [], startOptions: [] });

  expect(screen.queryByTestId("routines.taskForm.rotation.start")).toBeNull();
});
