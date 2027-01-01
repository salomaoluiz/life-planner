import { fireEvent, render, screen } from "@tests";

import InboxUpcomingDTO from "@application/dto/financial/InboxUpcomingDTO";
import UpcomingUIModel from "@screens/Financial/Inbox/models/UpcomingUIModel";

import inboxScreenTestIds from "../testIds";
import UpcomingPanel from "./UpcomingPanel";

const dto = new InboxUpcomingDTO({
  from: "2027-01",
  fxMissingCount: 0,
  items: [
    {
      accountId: "account-1",
      amount: 393610,
      assetId: null,
      categoryId: null,
      date: new Date(2027, 0, 10).toISOString(),
      description: "Apartment",
      estimated: false,
      key: "FINANCING:fin-1:2027-01",
      kind: "EXPENSE",
      month: "2027-01",
      originId: "fin-1",
      owner: "USER" as never,
      ownerId: "owner-1",
      source: "FINANCING",
      toAccountId: null,
    },
  ],
  origins: [],
  to: "2027-12",
  totals: {
    amount: 393610,
    byMonth: [],
    bySource: { FINANCING: 393610, GOAL: 0, REINVESTMENT: 0 },
    count: 1,
  },
});

describe("UpcomingPanel (fix 16)", () => {
  it("SHOULD draw the 12 month columns with a segment AND open the modal", () => {
    const onOpen = jest.fn();
    render(
      <UpcomingPanel
        model={
          new UpcomingUIModel(dto, { filter: "all", languageTag: "en-US" })
        }
        onOpen={onOpen}
      />,
    );
    const bars = inboxScreenTestIds.upcomingPanelBars;

    for (let month = 1; month <= 12; month += 1) {
      expect(
        screen.getByTestId(`${bars}-2027-${String(month).padStart(2, "0")}`),
      ).toBeOnTheScreen();
    }
    expect(screen.getByTestId(`${bars}-2027-01-accent`)).toBeOnTheScreen();

    fireEvent.press(screen.getByTestId(inboxScreenTestIds.upcomingPanelOpen));
    expect(onOpen).toHaveBeenCalled();
  });
});
