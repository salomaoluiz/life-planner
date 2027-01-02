import { act, renderHook } from "@testing-library/react-native";

import { OwnerType } from "@domain/entities/user/OwnerEntity";
import useRoutineMembers from "@screens/Routine/hooks/useRoutineMembers";

import useMarkComment from "./useMarkComment";

jest.mock("@screens/Routine/hooks/useRoutineMembers");

beforeEach(() => {
  jest.mocked(useRoutineMembers).mockReturnValue({
    isLoading: false,
    members: [
      { isSelf: true, name: "Ana", userId: "u-1" },
      { isSelf: false, name: "Marina", userId: "u-2" },
    ],
  });
});

it("SHOULD offer the members of the family AND send nothing for an empty field", () => {
  const { result } = renderHook(() => useMarkComment("f-1"));

  expect(useRoutineMembers).toHaveBeenCalledWith(OwnerType.FAMILY, "f-1");
  expect(result.current.field.members).toEqual([
    { id: "u-1", name: "Ana" },
    { id: "u-2", name: "Marina" },
  ]);
  expect(result.current.field.meId).toBe("u-1");
  expect(result.current.body).toBeUndefined();
});

it("SHOULD trim the body AND flag more than 10 lines as invalid", () => {
  const { result } = renderHook(() => useMarkComment("f-1"));

  act(() => result.current.field.onChange("  hi  "));

  expect(result.current.body).toBe("hi");
  expect(result.current.invalid).toBe(false);

  act(() => result.current.field.onChange("a\n".repeat(11)));

  expect(result.current.invalid).toBe(true);
});

it("SHOULD have no members for a personal routine", () => {
  const { result } = renderHook(() => useMarkComment(undefined));

  expect(result.current.field.members).toBeUndefined();
  expect(result.current.field.placeholder).toBe(
    "routines.comments.placeholderPersonal",
  );
});
