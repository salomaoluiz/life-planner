import { router } from "expo-router";

import { fireEvent, render, screen } from "@tests";

import IntegrationsLink from "./";
import { useIntegrationsLinkViewModel } from "./hooks";

jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));
jest.mock("./hooks");

beforeEach(() => {
  jest.clearAllMocks();
  jest.mocked(useIntegrationsLinkViewModel).mockReturnValue({
    count: 0,
    hasTokens: false,
  });
});

it("SHOULD open /integrations", () => {
  render(<IntegrationsLink />);

  fireEvent.press(screen.getByTestId("config.integrations.link"));

  expect(router.push).toHaveBeenCalledWith("/integrations");
});

it("SHOULD show the token count chip WHEN there are tokens", () => {
  jest.mocked(useIntegrationsLinkViewModel).mockReturnValue({
    count: 2,
    hasTokens: true,
  });

  render(<IntegrationsLink />);

  expect(
    screen.getByText('configurations.integrations.count_other {"count":2}'),
  ).toBeOnTheScreen();
  expect(screen.getByTestId("config.integrations.count")).toBeOnTheScreen();
});

it("SHOULD hide the chip WHILE there are no tokens", () => {
  render(<IntegrationsLink />);

  expect(screen.queryByTestId("config.integrations.count")).toBeNull();
});
