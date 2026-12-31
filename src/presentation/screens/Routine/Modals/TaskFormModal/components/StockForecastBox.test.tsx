import { render, screen } from "@tests";

import StockForecastBox from "./StockForecastBox";

it("SHOULD say No item linked WHEN nothing is linked", () => {
  render(<StockForecastBox line="" linked={false} />);

  expect(
    screen.getByTestId("routines.taskForm.stock.forecast-value"),
  ).toHaveTextContent("routines.stock.block.noItem");
  expect(screen.getByText("routines.stock.forecast.label")).toBeOnTheScreen();
  expect(
    screen.getByTestId("routines.taskForm.stock.forecast-hint"),
  ).toHaveTextContent("routines.stock.forecast.hint");
});

it("SHOULD show the line of the item that runs out first", () => {
  render(
    <StockForecastBox line="Dog food runs out in ~6 days (30 Dec)" linked />,
  );

  expect(
    screen.getByTestId("routines.taskForm.stock.forecast-value"),
  ).toHaveTextContent("Dog food runs out in ~6 days (30 Dec)");
});

it("SHOULD say there is no forecast yet WHEN linked items have no date", () => {
  render(<StockForecastBox line="" linked />);

  expect(
    screen.getByTestId("routines.taskForm.stock.forecast-value"),
  ).toHaveTextContent("routines.stock.forecast.none");
});
