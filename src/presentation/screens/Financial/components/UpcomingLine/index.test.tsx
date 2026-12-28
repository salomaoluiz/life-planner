import { fireEvent, render, screen } from "@tests";

import { OriginLine } from "@screens/Financial/Inbox/models/originLine";

import InboxOriginCard from "../InboxOriginCard";
import UpcomingLine from "./index";

const line: OriginLine = {
  amount: 4800000,
  count: 12,
  dots: 12,
  estimated: false,
  from: "Jan/2027",
  next: { amount: 400000, dateText: "Jan 10", monthText: "January" },
  status: {
    key: "financial.inbox.upcoming.monthDone.financing",
    month: "December",
  },
  to: "Dec/2027",
};

describe("UpcomingLine (spec 172 FR 8)", () => {
  it("SHOULD show +N, the range AND open the modal on press", () => {
    const onPress = jest.fn();

    render(
      <UpcomingLine
        line={line}
        onPress={onPress}
        source="FINANCING"
        testID="line"
      />,
    );

    expect(
      screen.getByText('financial.inbox.upcoming.more {"count":12}'),
    ).toBeOnTheScreen();

    fireEvent.press(screen.getByTestId("line"));

    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it("SHOULD say estimated for a reinvestment AND render nothing without upcoming items", () => {
    const { rerender } = render(
      <UpcomingLine
        line={line}
        onPress={jest.fn()}
        source="REINVESTMENT"
        testID="line"
      />,
    );

    expect(
      screen.getByText("financial.inbox.upcoming.estimated"),
    ).toBeOnTheScreen();

    rerender(
      <UpcomingLine
        line={{ ...line, count: 0 }}
        onPress={jest.fn()}
        source="REINVESTMENT"
        testID="line"
      />,
    );

    expect(screen.queryByTestId("line")).toBeNull();
  });
});

describe("UpcomingLine without a range", () => {
  it("SHOULD render the range with empty ends WHEN the line has no from or to", () => {
    render(
      <UpcomingLine
        line={{ ...line, from: null, to: null }}
        onPress={jest.fn()}
        source="GOAL"
        testID="line"
      />,
    );

    expect(screen.getByText(/"from":"","to":""/)).toBeOnTheScreen();
  });
});

describe("InboxOriginCard (spec 172 FR 8, 10)", () => {
  it("SHOULD render the open items AND the line below them", () => {
    const onOpenUpcoming = jest.fn();

    render(
      <InboxOriginCard
        line={line}
        next={null}
        onOpenUpcoming={onOpenUpcoming}
        originId="fin-1"
        source="FINANCING"
      >
        {null}
      </InboxOriginCard>,
    );

    expect(
      screen.getByTestId("financial.inbox.originCard.FINANCING.fin-1"),
    ).toBeOnTheScreen();

    fireEvent.press(
      screen.getByTestId("financial.inbox.originCard.upcomingLine.fin-1"),
    );

    expect(onOpenUpcoming).toHaveBeenCalled();
  });

  it("SHOULD show the recorded status AND the next item without buttons", () => {
    render(
      <InboxOriginCard
        line={line}
        next={{ amount: 400000, dateText: "Jan 10", description: "Car" }}
        onOpenUpcoming={jest.fn()}
        originId="fin-1"
        source="FINANCING"
      />,
    );

    expect(
      screen.getByTestId("financial.inbox.originCard.FINANCING.fin-1.next"),
    ).toBeOnTheScreen();
    expect(screen.getByText("Car")).toBeOnTheScreen();
    expect(
      screen.getByText(
        'financial.inbox.upcoming.monthDone.financing {"month":"December"}',
      ),
    ).toBeOnTheScreen();
  });
});
