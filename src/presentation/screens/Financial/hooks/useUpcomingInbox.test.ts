import { renderHook } from "@tests";

import InboxUpcomingDTO from "@application/dto/financial/InboxUpcomingDTO";
import OwnerDTO from "@application/dto/user/OwnerDTO";
import { financeKeys } from "@application/queryKeys/financeKeys";
import { useCases } from "@application/useCases";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import { useQuery } from "@infrastructure/fetcher";
import UseQueryFixture from "@infrastructure/fetcher/mocks/useQuery.fixture";
import useOwners from "@presentation/hooks/useOwners";

import useUpcomingInbox from "./useUpcomingInbox";

jest.mock("@presentation/hooks/useOwners");
jest.mock("@infrastructure/fetcher");
jest.mock("@application/useCases", () => ({
  useCases: {
    getFinancialInboxUpcomingUseCase: {
      execute: jest.fn(),
      uniqueName: "inbox_upcoming",
    },
  },
}));

const personal = new OwnerDTO({
  id: "user-id",
  name: "Alice",
  type: OwnerType.USER,
});
const archived = new OwnerDTO({
  archived: true,
  id: "family-1",
  name: "Family",
  type: OwnerType.FAMILY,
});
const query = new UseQueryFixture<InboxUpcomingDTO>();

beforeEach(() => {
  jest.clearAllMocks();
  query.reset();
  jest
    .mocked(useOwners)
    .mockReturnValue({ data: [personal, archived] } as never);
  jest.mocked(useQuery).mockImplementation((() => query.build()) as never);
});

it("SHOULD read the upcoming items of the active owners under the shared inbox key, by language", async () => {
  renderHook(() => useUpcomingInbox());
  const options = jest.mocked(useQuery).mock.calls[0][0];

  expect(options.cacheKey).toEqual(
    financeKeys.inbox.upcoming("user-id", expect.any(String) as never),
  );
  expect(options.enabled).toBe(true);

  await options.fetch();

  expect(
    useCases.getFinancialInboxUpcomingUseCase.execute,
  ).toHaveBeenCalledWith({
    locale: expect.any(String),
    ownerIds: ["user-id"],
  });
});

it("SHOULD wait for the owners AND honor enabled=false", () => {
  jest.mocked(useOwners).mockReturnValue({ data: undefined } as never);
  renderHook(() => useUpcomingInbox());
  jest.mocked(useOwners).mockReturnValue({ data: [personal] } as never);
  renderHook(() => useUpcomingInbox({ enabled: false }));

  expect(jest.mocked(useQuery).mock.calls[0][0].enabled).toBe(false);
  expect(jest.mocked(useQuery).mock.calls[1][0].enabled).toBe(false);
});
