import { fireEvent, render, screen } from "@tests";

import RoutineTasksCard from "./RoutineTasksCard";

const row = {
  dotColor: "#C2410C",
  label: "Feed Mel",
  taskId: "t-1",
  trailing: "200 g · every day",
};

function setup(note: string) {
  const onOpen = jest.fn();

  render(
    <RoutineTasksCard note={note} onOpen={onOpen} rows={[row] as never} />,
  );

  return onOpen;
}

it("SHOULD open the task of a row AND show the note WHEN there is one", () => {
  const onOpen = setup("By the routines it runs out in ~3 days.");

  fireEvent.press(screen.getByTestId("stock.itemDetail.routineTask.t-1"));

  expect(onOpen).toHaveBeenCalledWith(row);
  expect(
    screen.getByText("By the routines it runs out in ~3 days."),
  ).toBeOnTheScreen();
  expect(
    screen.getByTestId("stock.itemDetail.routineForecast"),
  ).toBeOnTheScreen();
});

it("SHOULD hide the note WHEN it is empty", () => {
  setup("");

  expect(screen.queryByTestId("stock.itemDetail.routineForecast")).toBeNull();
});
