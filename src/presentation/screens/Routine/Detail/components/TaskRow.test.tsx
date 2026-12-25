import { fireEvent, render, screen } from "@tests";

import { RoutineTask } from "@domain/entities/routine/RoutineEntities";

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

describe("chips AND menu (spec 182)", () => {
  function setupChips(
    history: RoutineTask["history"],
    extra: {
      compact?: boolean;
      onPress?: jest.Mock;
      onTurns?: jest.Mock;
      onViewHistory?: jest.Mock;
    } = {},
  ) {
    const model = new TaskRowUIModel(taskFixture({ history }), {
      isFamily: true,
      languageTag: "en-US",
      members,
      t: ((key: string) => key) as never,
    });

    render(
      <TaskRow
        compact={extra.compact ?? false}
        model={model}
        onPress={extra.onPress}
        onTurns={extra.onTurns}
        onViewHistory={extra.onViewHistory}
      />,
    );
  }

  it("SHOULD show the streak AND the rate chips with their labels AND ids", () => {
    setupChips({ rate30: 92, streak: 4, streakCapped: false });

    expect(
      screen.getByTestId("routines.detail.task.t-1.streak"),
    ).toBeOnTheScreen();
    expect(
      screen.getByLabelText("routines.detail.task.streakLabel"),
    ).toBeOnTheScreen();
    expect(screen.getByText("92%")).toBeOnTheScreen();
    expect(
      screen.getByTestId("routines.detail.task.t-1.rate").props.nativeID,
    ).toBe("routines.detail.task.t-1.rate");
  });

  it("SHOULD show no chip for a ONCE task", () => {
    setupChips(null);

    expect(screen.queryByTestId("routines.detail.task.t-1.streak")).toBeNull();
    expect(screen.queryByTestId("routines.detail.task.t-1.rate")).toBeNull();
  });

  it("SHOULD put the chips under the name on the phone", () => {
    setupChips(
      { rate30: 50, streak: 0, streakCapped: false },
      { compact: true },
    );

    expect(
      screen.getByTestId("routines.detail.task.t-1.rate"),
    ).toBeOnTheScreen();
  });

  it("SHOULD open the menu with Edit, View history AND the turns entry", () => {
    const onPress = jest.fn();
    const onViewHistory = jest.fn();

    setupChips(null, { onPress, onViewHistory });
    fireEvent.press(screen.getByTestId("routines.detail.task.t-1.menu"));

    expect(
      screen.getByTestId("routines.detail.task.t-1.menu.edit"),
    ).toBeOnTheScreen();

    fireEvent.press(
      screen.getByTestId("routines.detail.task.t-1.menu.history"),
    );

    expect(onViewHistory).toHaveBeenCalledWith("t-1");
  });

  it("SHOULD keep View history in a read-only routine AND hide Edit", () => {
    setupChips(null, { onViewHistory: jest.fn() });
    fireEvent.press(screen.getByTestId("routines.detail.task.t-1.menu"));

    expect(
      screen.queryByTestId("routines.detail.task.t-1.menu.edit"),
    ).toBeNull();
    expect(
      screen.getByTestId("routines.detail.task.t-1.menu.history"),
    ).toBeOnTheScreen();
  });

  it("SHOULD keep the turns icon next to the menu", () => {
    setupChips(null, { onTurns: jest.fn(), onViewHistory: jest.fn() });

    expect(
      screen.getByTestId("routines.detail.task.t-1.turns"),
    ).toBeOnTheScreen();
  });
});

describe("stock (spec 186 FR 17)", () => {
  const link = {
    description: "Dog food",
    forecastEmptyDate: "2026-12-27",
    itemId: "i-1",
    quantity: 0.2,
    state: "LOW" as const,
    stockQuantity: 0.4,
    timesLeft: 2,
    unit: "kilogram" as const,
  };

  function stocked(compact: boolean) {
    const model = new TaskRowUIModel(
      taskFixture({
        assigneeIds: ["u-1"],
        stockItems: [link],
        stockMode: "AUTO",
      }),
      {
        isFamily: true,
        languageTag: "en-US",
        members,
        t: ((key: string, params?: Record<string, unknown>) =>
          params ? `${key} ${JSON.stringify(params)}` : key) as never,
        today: "2026-12-24",
      },
    );

    render(<TaskRow compact={compact} model={model} />);
  }

  it("SHOULD show the chip, the badge, the times left, the mode AND when it runs out on the web", () => {
    stocked(false);

    expect(
      screen.getByTestId("routines.detail.stockChip.t-1.i-1"),
    ).toBeOnTheScreen();
    expect(
      screen.getByTestId("routines.detail.stockBadge.t-1.i-1"),
    ).toBeOnTheScreen();
    expect(
      screen.getByTestId("routines.detail.stockMode.t-1"),
    ).toBeOnTheScreen();
    expect(screen.getByText(/routines.stock.rowLeft/)).toBeOnTheScreen();
    expect(
      screen.getByText(/routines.stock.forecast.runsOut/),
    ).toBeOnTheScreen();
  });

  it("SHOULD keep the mode label off the phone row", () => {
    stocked(true);

    expect(
      screen.getByTestId("routines.detail.stockChip.t-1.i-1"),
    ).toBeOnTheScreen();
    expect(screen.queryByTestId("routines.detail.stockMode.t-1")).toBeNull();
  });

  it("SHOULD draw nothing about the stock for a task without links", () => {
    setup(["u-1"]);

    expect(
      screen.queryByTestId("routines.detail.stockChip.t-1.i-1"),
    ).toBeNull();
  });
});
