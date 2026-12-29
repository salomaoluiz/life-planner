import { renderHook } from "@tests";

import { useUser } from "@application/providers/user";
import { FamilyMemberStatus } from "@domain/entities/familyMember/FamilyMemberEnums";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import { useQuery } from "@infrastructure/fetcher";
import UseQueryFixture from "@infrastructure/fetcher/mocks/useQuery.fixture";

import useRoutineMembers from "./useRoutineMembers";

jest.mock("@infrastructure/fetcher");
jest.mock("@application/providers/user");
jest.mock("@application/useCases", () => ({
  useCases: {
    getFamilyMembersUseCase: { execute: jest.fn(), uniqueName: "members" },
  },
}));

const query = new UseQueryFixture<unknown>();

function setup(ownerType: OwnerType, ownerId?: string) {
  jest.mocked(useUser).mockReturnValue({
    data: { profile: { id: "me", name: "Ana" } },
  } as never);
  jest.mocked(useQuery).mockImplementation((() => query.build()) as never);

  return renderHook(() => useRoutineMembers(ownerType, ownerId));
}

beforeEach(() => {
  jest.clearAllMocks();
  query.reset();
});

it("SHOULD list only the user on a personal routine AND not read the family", () => {
  const { result } = setup(OwnerType.USER, "me");

  expect(result.current.members).toEqual([
    { isSelf: true, name: "Ana", userId: "me" },
  ]);
  expect(useQuery).toHaveBeenCalledWith(
    expect.objectContaining({ enabled: false }),
  );
});

it("SHOULD list the user first, then the joined members by name, without pending invites", () => {
  query.withData([
    {
      email: "z@example.com",
      name: "Zed",
      status: FamilyMemberStatus.JOINED,
      userId: "z",
    },
    {
      email: "b@example.com",
      name: "Bia",
      status: FamilyMemberStatus.JOINED,
      userId: "b",
    },
    { email: "p@example.com", status: FamilyMemberStatus.PENDING },
    {
      email: "me@example.com",
      name: "Ana",
      status: FamilyMemberStatus.JOINED,
      userId: "me",
    },
    { email: "n@example.com", status: FamilyMemberStatus.JOINED, userId: "n" },
  ]);

  const { result } = setup(OwnerType.FAMILY, "fam");

  expect(result.current.members.map((member) => member.userId)).toEqual([
    "me",
    "b",
    "n",
    "z",
  ]);
  expect(result.current.members[0].isSelf).toBe(true);
  expect(
    result.current.members.find((member) => member.userId === "n")?.name,
  ).toBe("n@example.com");
});

it("SHOULD run the fetch through the use case for the family", async () => {
  const { useCases } = jest.requireMock("@application/useCases");

  useCases.getFamilyMembersUseCase.execute.mockResolvedValue([]);
  setup(OwnerType.FAMILY, "fam");

  const { fetch } = jest.mocked(useQuery).mock.calls[0][0];

  await fetch();
  expect(useCases.getFamilyMembersUseCase.execute).toHaveBeenCalledWith("fam");
});

it("SHOULD list no one WHEN the profile is missing", () => {
  jest.mocked(useUser).mockReturnValue({ data: undefined } as never);
  jest.mocked(useQuery).mockImplementation((() => query.build()) as never);
  const personal = renderHook(() => useRoutineMembers(OwnerType.USER, "x"));

  expect(personal.result.current.members).toEqual([]);

  query.withData([
    {
      email: "b@example.com",
      name: "Bia",
      status: FamilyMemberStatus.JOINED,
      userId: "b",
    },
  ]);
  const family = renderHook(() => useRoutineMembers(OwnerType.FAMILY, "fam"));

  expect(family.result.current.members.map((member) => member.userId)).toEqual([
    "b",
  ]);
});

it("SHOULD be loading WHEN the family is fetching without data", () => {
  jest
    .mocked(useUser)
    .mockReturnValue({ data: { profile: { id: "me" } } } as never);
  jest
    .mocked(useQuery)
    .mockReturnValue({ data: undefined, isFetching: true } as never);

  const { result } = renderHook(() =>
    useRoutineMembers(OwnerType.FAMILY, "fam"),
  );

  expect(result.current.isLoading).toBe(true);
  expect(result.current.members[0].name).toBe("");
});
