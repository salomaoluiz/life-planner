import { render } from "@tests";

import InboxUpcomingDTO from "@application/dto/financial/InboxUpcomingDTO";
import UpcomingUIModel, {
  UpcomingFilter,
} from "@screens/Financial/Inbox/models/UpcomingUIModel";

import { UpcomingInboxModal } from "../";
import { UpcomingInboxVM, useUpcomingInboxViewModel } from "../hooks";

jest.mock("../hooks");

const dto = new InboxUpcomingDTO({
  from: "2027-01",
  fxMissingCount: 2,
  items: [
    {
      accountId: "account-1",
      amount: 393610,
      assetId: null,
      categoryId: null,
      date: new Date(2027, 0, 10).toISOString(),
      description: "Apartment · installment 15 of 360",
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

const mixedDto = new InboxUpcomingDTO({
  ...dto,
  items: [
    ...dto.items,
    {
      ...dto.items[0],
      estimated: true,
      key: "REINVESTMENT:owner-1:2027-01",
      originId: "owner-1",
      source: "REINVESTMENT",
    },
  ],
});

const handlers = {
  onClose: jest.fn(),
  onFilterChange: jest.fn(),
  onRetry: jest.fn(),
  onRowPress: jest.fn(),
};

function setup(
  overrides: Partial<UpcomingInboxVM> = {},
  filter: UpcomingFilter = "all",
) {
  jest
    .mocked(useUpcomingInboxViewModel)
    .mockReturnValue(viewModel(overrides, filter));

  return render(<UpcomingInboxModal />);
}

function viewModel(
  overrides: Partial<UpcomingInboxVM> = {},
  filter: UpcomingFilter = "all",
): UpcomingInboxVM {
  return {
    filter,
    isError: false,
    isLoading: false,
    languageTag: "en-US",
    model: new UpcomingUIModel(dto, { filter, languageTag: "en-US" }),
    ...handlers,
    ...overrides,
  };
}

export { dto, handlers, mixedDto, setup };
