import { render, screen } from "@tests";

import InvestmentHistory from "./index";

jest.mock(
  "react-native-safe-area-context",
  () => jest.requireActual("react-native-safe-area-context/jest/mock").default,
);
jest.mock("@screens/Activity", () => ({
  __esModule: true,
  default: () => {
    const { Text } = jest.requireActual("react-native");

    return <Text>activity</Text>;
  },
}));

it("SHOULD show the history section header AND the activity inside the padded screen", () => {
  render(<InvestmentHistory />);

  expect(screen.getByTestId("investment.history.screen")).toBeOnTheScreen();
  expect(screen.getByText("investment.sections.history")).toBeOnTheScreen();
  expect(screen.getByText("activity")).toBeOnTheScreen();
});
