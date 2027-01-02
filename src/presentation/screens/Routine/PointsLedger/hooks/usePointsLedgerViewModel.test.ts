import { renderHook } from "@testing-library/react-native";
import { useLocalSearchParams } from "expo-router";

import { useUser } from "@application/providers/user";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import useOwners from "@presentation/hooks/useOwners";
import usePointsLedgerModel from "@screens/Routine/Points/hooks/usePointsLedgerModel";
import { readPointsFamilyId } from "@screens/Routine/Points/hooks/usePointsUiState";

import usePointsLedgerViewModel from "./usePointsLedgerViewModel";

jest.mock("@application/providers/user");
jest.mock("@presentation/hooks/useOwners");
jest.mock("@screens/Routine/Points/hooks/usePointsLedgerModel");
jest.mock("@screens/Routine/Points/hooks/usePointsUiState");
jest.mock("expo-router", () => ({ useLocalSearchParams: jest.fn() }));

const owners = [
  { archived: true, id: "f-old", name: "Old", type: OwnerType.FAMILY },
  { archived: false, id: "f-a", name: "Silva", type: OwnerType.FAMILY },
];

function setup(params: Record<string, string>, remembered = "") {
  jest.mocked(useLocalSearchParams).mockReturnValue(params);
  jest
    .mocked(useUser)
    .mockReturnValue({ data: { profile: { id: "u-1" } } } as never);
  jest.mocked(useOwners).mockReturnValue({ data: owners } as never);
  jest.mocked(readPointsFamilyId).mockReturnValue(remembered);
  jest.mocked(usePointsLedgerModel).mockReturnValue({ lines: [] } as never);

  return renderHook(() => usePointsLedgerViewModel());
}

beforeEach(() => jest.clearAllMocks());

it("SHOULD read the family of ?family= first", () => {
  const { result } = setup({ family: "f-old" });

  expect(result.current.familyId).toBe("f-old");
  expect(usePointsLedgerModel).toHaveBeenCalledWith("f-old");
});

it("SHOULD use the remembered family, else the first non-archived one", () => {
  expect(setup({}, "f-old").result.current.familyId).toBe("f-old");
  expect(setup({}).result.current.familyId).toBe("f-a");
  expect(setup({}).result.current.subtitle).toContain("Silva");
});
