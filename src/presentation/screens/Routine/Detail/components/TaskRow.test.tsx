import { fireEvent, render, screen } from "@tests";

import { taskFixture } from "../../mocks/fixtures";
import TaskRowUIModel from "../models/TaskRowUIModel";
import TaskRow from "./TaskRow";

const members = new Map([
  ["u-1", { name: "Ana" }],
  ["u-2", { name: "Bia" }],
]);

function setup(
  assigneeIds: string[],
  compact = false,
  onPress?: jest.Mock,
  alert?: string,
) {
  const model = new TaskRowUIModel(taskFixture({ assigneeIds }), {
    isFamily: true,
    languageTag: "en-US",
    members,
    t: ((key: string) => key) as never,
  });

  render(
    <TaskRow alert={alert} compact={compact} model={model} onPress={onPress} />,
  );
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

describe("rotation (spec 175)", () => {
  function rotationSetup(compact: boolean) {
    const model = new TaskRowUIModel(
      taskFixture({
        assigneeIds: [],
        assignmentMode: "ROTATION",
        rotation: {
          anchorDate: "2026-12-21",
          anchorPosition: 0,
          memberIds: ["u-2", "u-1"],
          unit: "WEEK",
        },
      }),
      {
        isFamily: true,
        languageTag: "en-US",
        meId: "u-1",
        members,
        t: ((key: string) => key) as never,
        today: "2026-12-23",
      },
    );

    render(<TaskRow compact={compact} model={model} />);
  }

  it("SHOULD show the turn chip AND the members instead of the assignees", () => {
    rotationSetup(false);

    expect(
      screen.getByTestId("routines.detail.task.t-1.turn"),
    ).toBeOnTheScreen();
    expect(
      screen.getByText("routines.detail.rotation.thisWeek"),
    ).toBeOnTheScreen();
    expect(screen.queryByText("routines.detail.anyMember")).toBeNull();
  });

  it("SHOULD put the chip under the summary on the phone", () => {
    rotationSetup(true);

    expect(
      screen.getByTestId("routines.detail.task.t-1.turn"),
    ).toBeOnTheScreen();
  });
});

it("SHOULD show the weight of a family task in the meta line (spec 176)", () => {
  setup(["u-1"]);

  expect(
    screen.getByTestId("routines.detail.task.t-1.weight"),
  ).toHaveTextContent("routines.detail.weight");
});

it("SHOULD show no weight on a personal routine (spec 176)", () => {
  const model = new TaskRowUIModel(taskFixture(), {
    isFamily: false,
    languageTag: "en-US",
    members,
    t: ((key: string) => key) as never,
  });

  render(<TaskRow compact={false} model={model} />);

  expect(screen.queryByTestId("routines.detail.task.t-1.weight")).toBeNull();
});

it("SHOULD show the turn alert line WHEN there is one (spec 179)", () => {
  setup(["u-1"], false, undefined, "Ana did not do the last 3 times");

  expect(screen.getByText("Ana did not do the last 3 times")).toBeOnTheScreen();
  expect(
    screen.getByTestId("routines.detail.task.t-1.alert"),
  ).toBeOnTheScreen();
});

it("SHOULD show no alert line WHEN there is none (spec 179)", () => {
  setup(["u-1"]);

  expect(screen.queryByTestId("routines.detail.task.t-1.alert")).toBeNull();
});
