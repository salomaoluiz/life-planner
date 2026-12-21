import { fireEvent, render, screen } from "@tests";

import InboxShareLine from "./index";

const mockPush = jest.fn();

jest.mock("expo-router", () => ({
  router: { push: (...args: unknown[]) => mockPush(...args) },
}));

describe("InboxShareLine (spec 166 FR 20)", () => {
  it("SHOULD show nothing WHEN there are no items", () => {
    render(<InboxShareLine amountCents={0} count={0} place="home" />);

    expect(screen.queryByTestId("financial.inboxShare.home")).toBeNull();
  });

  it("SHOULD show the signed net AND open the inbox screen on press", () => {
    render(<InboxShareLine amountCents={-50340} count={2} place="home" />);

    expect(screen.getByText(/financial\.inbox\.includes.*−/)).toBeTruthy();

    fireEvent.press(screen.getByTestId("financial.inboxShare.home"));

    expect(mockPush).toHaveBeenCalledWith("/financial/inbox");
  });

  it("SHOULD omit the minus for a positive net AND call a custom handler", () => {
    const onPress = jest.fn();

    render(
      <InboxShareLine
        amountCents={1000}
        count={1}
        onPress={onPress}
        place="month"
      />,
    );

    expect(
      screen.getByText(/financial\.inbox\.includes/).props.children,
    ).not.toMatch(/−/);

    fireEvent.press(screen.getByTestId("financial.inboxShare.month"));

    expect(onPress).toHaveBeenCalledTimes(1);
  });
});
