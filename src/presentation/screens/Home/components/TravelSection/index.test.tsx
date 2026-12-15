import { fireEvent, render, screen } from "@tests";

import { TripStatus } from "@domain/entities/travel/TripEntities";
import {
  afterCard,
  beforeCard,
  duringCard,
  homeFixture,
  tripFixture,
} from "@screens/Home/models/mocks/travelHome.fixture";
import { TravelHomeSectionUIModel } from "@screens/Home/models/TravelHomeUIModel";
import homeTestIds from "@screens/Home/testIds";

import TravelSection from "./";

const context = { languageTag: "en-US", today: "2027-04-14" };

function setup(travel: ReturnType<typeof travelOf>, isSplitLayout = false) {
  return render(
    <TravelSection isSplitLayout={isSplitLayout} travel={travel} />,
  );
}

function travelOf(
  cards: Parameters<typeof homeFixture>[0],
  over: Record<string, unknown> = {},
) {
  return {
    copied: false,
    data: new TravelHomeSectionUIModel(homeFixture(cards), context),
    isError: false,
    isLoading: false,
    lastPlacement: "TOP",
    onAddExpense: jest.fn(),
    onComplete: jest.fn(),
    onCopied: jest.fn(),
    onCopyCode: jest.fn(),
    onDismiss: jest.fn(),
    onEstimated: jest.fn(),
    onLine: jest.fn(),
    onOpen: jest.fn(),
    onReport: jest.fn(),
    onSeeAll: jest.fn(),
    onSettlement: jest.fn(),
    onStart: jest.fn(),
    placement: "TOP",
    refetch: jest.fn(),
    ...over,
  } as never;
}

describe("TravelSection (spec 154)", () => {
  it("SHOW nothing while loading without a known place AND a skeleton with one", () => {
    const none = travelOf([], {
      data: undefined,
      isLoading: true,
      lastPlacement: null,
    });
    const { toJSON } = setup(none);

    expect(toJSON()).toBeNull();

    setup(travelOf([], { data: undefined, isLoading: true }));

    expect(screen.toJSON()).not.toBeNull();
  });

  it("SHOULD render the DURING card with the money, the itinerary AND the actions", () => {
    const travel = travelOf([duringCard()]) as never as Record<
      string,
      jest.Mock
    >;

    setup(travel as never);

    expect(
      screen.getByTestId(homeTestIds.travelCard("during")),
    ).toBeOnTheScreen();
    expect(screen.getByText("R$319.98")).toBeOnTheScreen();
    expect(screen.getAllByTestId(homeTestIds.travelItineraryItem)).toHaveLength(
      3,
    );

    fireEvent.press(screen.getByTestId(homeTestIds.travelCopyCode));
    fireEvent.press(screen.getByTestId(homeTestIds.travelAddExpense));
    fireEvent.press(screen.getByTestId(homeTestIds.travelOpen));

    expect(travel.onCopyCode).toHaveBeenCalledWith("ABC123");
    expect(travel.onAddExpense).toHaveBeenCalledWith("trip-1");
    expect(travel.onOpen).toHaveBeenCalledWith("trip-1");
  });

  it("SHOULD show the over, exhausted and fallback states of the day AND no add button on an archived family", () => {
    const card = duringCard();
    const base = card.during!;
    const over = duringCard({
      during: {
        ...base,
        day: {
          ...base.day,
          allowance: {
            amount: 1000,
            leftToday: -500,
            spentToday: 1500,
            usedBp: 15000,
          },
          state: "OVER",
        },
      } as never,
      trip: tripFixture({ canWrite: false, currency: undefined }),
    });

    setup(travelOf([over]));

    expect(screen.getByText("home.travel.overToday")).toBeOnTheScreen();
    expect(screen.queryByTestId(homeTestIds.travelAddExpense)).toBeNull();
  });

  it("SHOULD render the exhausted, average and tomorrow-only variants of the DURING card", () => {
    const base = duringCard().during!;
    const variants = [
      { ...base, day: { ...base.day, allowance: null, state: "EXHAUSTED" } },
      {
        ...base,
        day: {
          ...base.day,
          allowance: null,
          fallback: { averagePerDay: 10000, spentToday: 2500 },
          state: "NO_DAILY",
        },
      },
      {
        ...base,
        day: {
          ...base.day,
          allowance: null,
          fallback: { spentToday: 2500 },
          state: "NO_DAILY",
        },
      },
      {
        ...base,
        itinerary: {
          items: [],
          moreCount: 0,
          tomorrowFirst: { name: "Museum", startTime: "09:00" },
        },
      },
      { ...base, itinerary: { items: [], moreCount: 0 } },
    ];

    variants.forEach((during) => {
      const { unmount } = setup(
        travelOf([duringCard({ during: during as never })]),
      );

      expect(
        screen.getByTestId(homeTestIds.travelCard("during")),
      ).toBeOnTheScreen();
      unmount();
    });
  });

  it("SHOULD render the BEFORE card with its lines AND open each one", () => {
    const travel = travelOf([beforeCard()]) as never as Record<
      string,
      jest.Mock
    >;

    setup(travel as never);

    expect(screen.getByTestId(homeTestIds.travelCountdown)).toBeOnTheScreen();

    ["BOOKINGS", "BUDGET", "ITINERARY", "PLACES"].forEach((kind) => {
      fireEvent.press(screen.getByTestId(homeTestIds.travelLine(kind)));
      expect(travel.onLine).toHaveBeenCalledWith("trip-1", kind);
    });
    fireEvent.press(screen.getByTestId(homeTestIds.travelOpen));

    expect(travel.onOpen).toHaveBeenCalledWith("trip-1");
  });

  it("SHOULD offer Start WHEN the trip already began AND hide it on an archived family", () => {
    const started = beforeCard({
      before: { daysToStart: 0, lines: [], started: true },
    });
    const travel = travelOf([started]) as never as Record<string, jest.Mock>;

    setup(travel as never);
    fireEvent.press(screen.getByTestId(homeTestIds.travelStart));

    expect(travel.onStart).toHaveBeenCalledWith("trip-1");
    expect(screen.queryByTestId(homeTestIds.travelCountdown)).toBeNull();

    screen.unmount();
    setup(
      travelOf([
        beforeCard({
          before: { daysToStart: 0, lines: [], started: true },
          trip: tripFixture({ canWrite: false, status: TripStatus.PLANNING }),
        }),
      ]),
    );

    expect(screen.queryByTestId(homeTestIds.travelStart)).toBeNull();
  });

  it("SHOULD render the AFTER card with Complete, the report AND the dismiss", () => {
    const travel = travelOf([afterCard()]) as never as Record<
      string,
      jest.Mock
    >;

    setup(travel as never);

    expect(screen.getByTestId(homeTestIds.travelTotal)).toBeOnTheScreen();

    fireEvent.press(screen.getByTestId(homeTestIds.travelComplete));
    fireEvent.press(screen.getByTestId(homeTestIds.travelReport));
    fireEvent.press(screen.getByTestId(homeTestIds.travelDismiss));
    fireEvent.press(
      screen.getByText('home.travel.estimatedToConfirm {"count":3}'),
    );

    expect(travel.onComplete).toHaveBeenCalledWith("trip-1");
    expect(travel.onReport).toHaveBeenCalledWith("trip-1");
    expect(travel.onDismiss).toHaveBeenCalledWith("trip-1");
    expect(travel.onEstimated).toHaveBeenCalledWith("trip-1");
  });

  it("SHOULD make the report the primary action of a DONE trip without Complete, dismiss or budget", () => {
    const card = afterCard({
      trip: tripFixture({ canWrite: false, status: TripStatus.DONE }),
    });

    setup(
      travelOf([
        {
          ...card,
          after: {
            ...card.after!,
            bookingsLeftToPay: 0,
            budget: null,
            estimatedCount: 0,
          },
        },
      ]),
    );

    expect(screen.queryByTestId(homeTestIds.travelComplete)).toBeNull();
    expect(screen.queryByTestId(homeTestIds.travelDismiss)).toBeNull();
    expect(screen.getByTestId(homeTestIds.travelReport)).toBeOnTheScreen();
  });

  it("SHOULD collapse the second card to a row on the phone WHEN the first is DURING", () => {
    const travel = travelOf([duringCard(), beforeCard()]) as never as Record<
      string,
      jest.Mock
    >;

    setup(travel as never);

    expect(screen.getByTestId(homeTestIds.travelCollapsed)).toBeOnTheScreen();
    expect(screen.queryByTestId(homeTestIds.travelCard("before"))).toBeNull();

    fireEvent.press(screen.getByText("home.travel.open"));

    expect(travel.onOpen).toHaveBeenCalledWith("trip-1");
  });

  it("SHOULD collapse an AFTER second card too", () => {
    setup(travelOf([duringCard(), afterCard()]));

    expect(screen.getByTestId(homeTestIds.travelCollapsed)).toBeOnTheScreen();
  });

  it("SHOULD show both cards full on the wide layout AND keep a lone card in one column", () => {
    setup(travelOf([duringCard(), beforeCard()]), true);

    expect(
      screen.getByTestId(homeTestIds.travelCard("during")),
    ).toBeOnTheScreen();
    expect(
      screen.getByTestId(homeTestIds.travelCard("before")),
    ).toBeOnTheScreen();
    expect(screen.queryByTestId(homeTestIds.travelCollapsed)).toBeNull();

    screen.unmount();
    setup(travelOf([beforeCard()]), true);

    expect(
      screen.getByTestId(homeTestIds.travelCard("before")),
    ).toBeOnTheScreen();
  });

  it("SHOULD render the copy toast", () => {
    setup(travelOf([beforeCard()], { copied: true }));

    expect(screen.getByText("travel.booking.copied")).toBeOnTheScreen();
  });
});

describe("TravelSection settlement line (spec 160 FR 24)", () => {
  const line = {
    amount: 89000,
    debtor: "TRAVELER:t5",
    debtorName: "Bia",
    householdOwes: false,
    kind: "SETTLEMENT" as const,
    moreCount: 1,
  };

  it("SHOULD show the line first on the AFTER card AND open the settlements on press", () => {
    const card = afterCard();
    const travel = travelOf([
      { ...card, after: { ...card.after!, lines: [line] } },
    ]) as never as Record<string, jest.Mock>;

    setup(travel as never);

    fireEvent.press(
      screen.getByText(
        /home\.travel\.settlement \{"amount":"[^"]*","name":"Bia"\}.*/,
      ),
    );

    expect(travel.onSettlement).toHaveBeenCalledWith("trip-1");
    expect(screen.getByTestId(homeTestIds.travelSettlement)).toBeOnTheScreen();
  });

  it("SHOULD not show the line WHEN there is nothing left to settle", () => {
    setup(travelOf([afterCard()]));

    expect(screen.queryByTestId(homeTestIds.travelSettlement)).toBeNull();
  });
});
