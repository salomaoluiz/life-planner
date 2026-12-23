import { fireEvent, render, screen } from "@tests";

import { taskFixture } from "../../mocks/fixtures";
import TaskRowUIModel from "../models/TaskRowUIModel";
import TaskRow from "./TaskRow";

const members = new Map([
  ["u-1", { name: "Ana" }],
  ["u-2", { name: "Bia" }],
]);

function setup(assigneeIds: string[], compact = false, onPress?: jest.Mock) {
  const model = new TaskRowUIModel(taskFixture({ assigneeIds }), {
    isFamily: true,
    languageTag: "en-US",
    members,
    t: ((key: string) => key) as never,
  });

  render(<TaskRow compact={compact} model={model} onPress={onPress} />);
}

it("SHOULD show Any member WHEN nobody is assigned", () => {
  setup([]);

  expect(screen.getByText("routines.detail.anyMember")).toBeOnTheScreen();
});

it("SHOULD show avatars for one person AND Anyone with avatars for several", () => {
  setup(["u-1"]);
  expect(screen.queryByText("routines.detail.anyone")).toBeNull();
  screen.unmount();

  setup(["u-1", "u-2"]);
  expect(screen.getByText("routines.detail.anyone")).toBeOnTheScreen();
});

it("SHOULD put Anyone in the summary line on the phone", () => {
  setup(["u-1", "u-2"], true);

  expect(screen.getByText(/routines.detail.anyone/)).toBeOnTheScreen();
});

it("SHOULD open the task WHEN pressed AND not react WITHOUT a handler", () => {
  const onPress = jest.fn();

  setup(["u-1"], false, onPress);
  fireEvent.press(screen.getByTestId("routines.detail.task.t-1"));

  expect(onPress).toHaveBeenCalledWith("t-1");
  screen.unmount();

  setup(["u-1"]);
  expect(
    screen.getByTestId("routines.detail.task.t-1").props.accessibilityState
      .disabled,
  ).toBe(true);
});
