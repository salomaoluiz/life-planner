import { renderHook } from "@tests";

import OwnerDTO from "@application/dto/user/OwnerDTO";
import { financeKeys } from "@application/queryKeys/financeKeys";
import { useCases } from "@application/useCases";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import { useQuery } from "@infrastructure/fetcher";
import UseQueryFixture from "@infrastructure/fetcher/mocks/useQuery.fixture";
import useOwners from "@presentation/hooks/useOwners";

import useFinancialInboxCount from "./useFinancialInboxCount";

jest.mock("@presentation/hooks/useOwners");
jest.mock("@infrastructure/fetcher");
jest.mock("@application/useCases", () => ({
  useCases: {
    getFinancialInboxCountUseCase: {
      execute: jest.fn(),
      uniqueName: "inbox_count",
    },
  },
}));

const personal = new OwnerDTO({
  id: "user-id",
  name: "Alice",
  type: OwnerType.USER,
});
const family = new OwnerDTO({
  id: "family-1",
  name: "Family",
  type: OwnerType.FAMILY,
});
const query = new UseQueryFixture<number>();

beforeEach(() => {
  jest.clearAllMocks();
  query.reset();
  jest.mocked(useOwners).mockReturnValue({ data: [personal, family] } as never);
  jest.mocked(useQuery).mockImplementation((() => query.build()) as never);
});

it("SHOULD read the count of every readable owner under the shared inbox count key", async () => {
  query.withData(4);

  const { result } = renderHook(() => useFinancialInboxCount());
  const options = jest.mocked(useQuery).mock.calls[0][0];

  expect(options.cacheKey).toEqual(financeKeys.inbox.count("user-id,family-1"));
  expect(options.enabled).toBe(true);
  expect(result.current).toBe(4);

  jest
    .mocked(useCases.getFinancialInboxCountUseCase.execute)
    .mockResolvedValueOnce(2);
  await expect(options.fetch()).resolves.toBe(2);
  expect(useCases.getFinancialInboxCountUseCase.execute).toHaveBeenCalledWith({
    ownerIds: ["user-id", "family-1"],
  });
});

it("SHOULD stay disabled WITHOUT owners AND return 0 without data", () => {
  jest.mocked(useOwners).mockReturnValue({ data: undefined } as never);

  const { result } = renderHook(() => useFinancialInboxCount());
  const options = jest.mocked(useQuery).mock.calls[0][0];

  expect(options.enabled).toBe(false);
  expect(result.current).toBe(0);
});
