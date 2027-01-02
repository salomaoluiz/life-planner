import { renderHook } from "@testing-library/react-native";

import { OwnerType } from "@domain/entities/user/OwnerEntity";
import useOwners from "@presentation/hooks/useOwners";

import useVisibleRoutineSections from "./useVisibleRoutineSections";

jest.mock("@presentation/hooks/useOwners");

function sections(data: unknown) {
  jest.mocked(useOwners).mockReturnValue({ data } as never);

  return renderHook(() => useVisibleRoutineSections()).result.current.map(
    (item) => item.section,
  );
}

const personal = {
  archived: false,
  id: "u-1",
  name: "Ana",
  type: OwnerType.USER,
};
const family = {
  archived: false,
  id: "f-1",
  name: "Home",
  type: OwnerType.FAMILY,
};

it("SHOULD hide Split WHILE the owners load (no flicker)", () => {
  expect(sections(undefined)).toEqual([
    "today",
    "week",
    "routines",
    "maintenance",
    "summary",
  ]);
});

it("SHOULD hide Split for a user with no family", () => {
  expect(sections([personal])).toEqual([
    "today",
    "week",
    "routines",
    "maintenance",
    "summary",
  ]);
});

it("SHOULD show Split with one family, an archived one included", () => {
  expect(sections([personal, family])).toEqual([
    "today",
    "week",
    "routines",
    "maintenance",
    "balance",
    "summary",
    "points",
  ]);
  expect(sections([personal, { ...family, archived: true }])).toEqual([
    "today",
    "week",
    "routines",
    "maintenance",
    "balance",
    "summary",
    "points",
  ]);
});

it("SHOULD skip the owners read WHEN it is disabled", () => {
  jest.mocked(useOwners).mockReturnValue({ data: undefined } as never);

  renderHook(() => useVisibleRoutineSections({ enabled: false }));

  expect(useOwners).toHaveBeenCalledWith({ enabled: false });
});
