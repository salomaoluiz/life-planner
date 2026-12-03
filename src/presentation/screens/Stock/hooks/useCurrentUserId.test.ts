import { renderHook } from "@testing-library/react-native";

import useOwners from "@presentation/hooks/useOwners";

import useCurrentUserId from "./useCurrentUserId";

jest.mock("@presentation/hooks/useOwners");

it("SHOULD return the id of the personal owner (the signed-in user)", () => {
  jest.mocked(useOwners).mockReturnValue({
    data: [
      { id: "family-1", type: "FAMILY" },
      { id: "user-1", type: "USER" },
    ],
  } as never);

  expect(renderHook(() => useCurrentUserId()).result.current).toBe("user-1");
});

it("SHOULD return nothing while the owners are loading", () => {
  jest.mocked(useOwners).mockReturnValue({ data: undefined } as never);

  expect(renderHook(() => useCurrentUserId()).result.current).toBeUndefined();
});
