import { fireEvent, render, screen } from "@tests";

import { PointsRequestUI } from "@screens/Routine/Points/models/PointsUIModel";

import RequestsBlock from "./";

const other: PointsRequestUI = {
  canCancel: false,
  canConfirm: true,
  id: "q-1",
  mine: false,
  needsOther: false,
  pointsText: "50 points",
  title: "Ana asked for: A day off",
};
const mine: PointsRequestUI = {
  canCancel: true,
  canConfirm: false,
  id: "q-2",
  mine: true,
  needsOther: true,
  pointsText: "30 points",
  title: "You asked for: Movie",
};

function setup(requests: PointsRequestUI[], readOnly = false) {
  const props = {
    busy: false,
    compact: false,
    onCancel: jest.fn(),
    onConfirm: jest.fn(),
    onRefuse: jest.fn(),
  };

  render(<RequestsBlock {...props} readOnly={readOnly} requests={requests} />);

  return props;
}

it("SHOULD confirm or refuse another member's request AND cancel your own", () => {
  const props = setup([other, mine]);

  fireEvent.press(screen.getByTestId("routines.points.request.q-1.confirm"));
  fireEvent.press(screen.getByTestId("routines.points.request.q-1.refuse"));
  fireEvent.press(screen.getByTestId("routines.points.request.q-2.cancel"));

  expect(props.onConfirm).toHaveBeenCalledWith("q-1");
  expect(props.onRefuse).toHaveBeenCalledWith("q-1");
  expect(props.onCancel).toHaveBeenCalledWith("q-2");
  expect(
    screen.queryByTestId("routines.points.request.q-2.confirm"),
  ).toBeNull();
});

it("SHOULD say another member is needed WHEN nobody else can confirm", () => {
  setup([mine]);

  expect(screen.getByText("routines.points.nobodyToConfirm")).toBeOnTheScreen();
});

it("SHOULD say there is no open request", () => {
  setup([]);

  expect(
    screen.getByTestId("routines.points.requests.empty"),
  ).toBeOnTheScreen();
});

it("SHOULD hide the answers on a read-only family", () => {
  setup([other], true);

  expect(
    screen.queryByTestId("routines.points.request.q-1.confirm"),
  ).toBeNull();
});
