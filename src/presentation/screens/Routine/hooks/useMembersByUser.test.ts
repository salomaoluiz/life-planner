import { renderHook } from "@tests";

import { FamilyMemberStatus } from "@domain/entities/familyMember/FamilyMemberEnums";
import { useQueries } from "@infrastructure/fetcher";

import useMembersByUser from "./useMembersByUser";

jest.mock("@infrastructure/fetcher");
jest.mock("@application/useCases", () => ({
  useCases: {
    getFamilyMembersUseCase: { execute: jest.fn(), uniqueName: "members" },
  },
}));

it("SHOULD read each family once AND map the joined members by user id", () => {
  jest.mocked(useQueries).mockReturnValue([
    {
      data: [
        {
          email: "a@example.com",
          name: "Ana",
          photoUrl: "p",
          status: FamilyMemberStatus.JOINED,
          userId: "a",
        },
        { email: "x@example.com", status: FamilyMemberStatus.PENDING },
      ],
    },
    {
      data: [
        {
          email: "b@example.com",
          status: FamilyMemberStatus.JOINED,
          userId: "b",
        },
      ],
    },
    { data: undefined },
  ] as never);

  const { result } = renderHook(() =>
    useMembersByUser(["f2", "f1", "f1", "f3"]),
  );

  const queries = jest.mocked(useQueries).mock.calls[0][0].queries;

  expect(queries.map((query) => query.cacheKey)).toEqual([
    ["members", "f1"],
    ["members", "f2"],
    ["members", "f3"],
  ]);
  expect(result.current.get("a")).toEqual({ name: "Ana", photoUrl: "p" });
  expect(result.current.get("b")?.name).toBe("b@example.com");
  expect(result.current.size).toBe(2);
});

it("SHOULD run the fetch of each family through the use case", async () => {
  const { useCases } = jest.requireMock("@application/useCases");

  useCases.getFamilyMembersUseCase.execute.mockResolvedValue([]);
  jest.mocked(useQueries).mockReturnValue([{ data: [] }] as never);

  renderHook(() => useMembersByUser(["f1"]));

  const [query] = jest.mocked(useQueries).mock.calls[0][0].queries;

  await expect(query.fetch()).resolves.toEqual([]);
  expect(useCases.getFamilyMembersUseCase.execute).toHaveBeenCalledWith("f1");
});
