import { fireEvent, render, screen } from "@tests";

import { routineFixture } from "../../mocks/fixtures";
import RoutineCardUIModel from "../models/RoutineCardUIModel";
import RoutineCard from "./RoutineCard";

const members = new Map([["u-2", { name: "Bia" }]]);

function setup(compact: boolean, overrides = {}) {
  const model = new RoutineCardUIModel(routineFixture(overrides), {
    members,
    selfId: "u-1",
    showOwner: true,
    t: ((key: string) => key) as never,
  });
  const handlers = {
    onDelete: jest.fn(),
    onPress: jest.fn(),
    onReactivate: jest.fn(),
  };

  render(<RoutineCard compact={compact} model={model} {...handlers} />);

  return handlers;
}

it("SHOULD show the people as avatars on the wide layout", () => {
  setup(false);

  expect(screen.getByLabelText(/routines.detail.assignedTo/)).toBeOnTheScreen();
});

it("SHOULD show the people as text on the phone", () => {
  setup(true);

  expect(screen.getByText(/routines.card.peopleTwo/)).toBeOnTheScreen();
});

it("SHOULD show NO people on a personal routine AND the family name on a family one", () => {
  setup(false);
  expect(screen.getByText("Family One")).toBeOnTheScreen();
  screen.unmount();

  setup(false, {
    assigneeIds: [],
    owner: { id: "u-1", name: "", type: "USER" },
  });
  expect(screen.queryByLabelText(/routines.detail.assignedTo/)).toBeNull();
  expect(screen.getByText("routines.form.personal")).toBeOnTheScreen();
});

it("SHOULD open the routine WHEN pressed", () => {
  const handlers = setup(false);

  fireEvent.press(screen.getByTestId("routines.list.card.r-1"));

  expect(handlers.onPress).toHaveBeenCalledWith("r-1");
});

it("SHOULD show the read only badge WHEN the family is archived, even without the owner", () => {
  const model = new RoutineCardUIModel(routineFixture({ readOnly: true }), {
    members,
    selfId: "u-1",
    showOwner: false,
    t: ((key: string) => key) as never,
  });

  render(
    <RoutineCard
      compact
      model={model}
      onDelete={jest.fn()}
      onPress={jest.fn()}
      onReactivate={jest.fn()}
    />,
  );

  expect(screen.getByTestId("routines.list.read-only-badge")).toBeOnTheScreen();
});

it("SHOULD hide the owner badge WHEN the owner is not shown AND the routine is writable", () => {
  const model = new RoutineCardUIModel(routineFixture(), {
    members,
    selfId: "u-1",
    showOwner: false,
    t: ((key: string) => key) as never,
  });

  render(
    <RoutineCard
      compact
      model={model}
      onDelete={jest.fn()}
      onPress={jest.fn()}
      onReactivate={jest.fn()}
    />,
  );

  expect(screen.queryByText("Family One")).toBeNull();
});
