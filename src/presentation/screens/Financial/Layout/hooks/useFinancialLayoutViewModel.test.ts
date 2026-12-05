import { usePathname } from "expo-router";
import { useWindowDimensions } from "react-native";

import { renderHook } from "@tests";

import useFinancialLayoutViewModel from "./useFinancialLayoutViewModel";

jest.mock("expo-router", () => ({
  router: { push: jest.fn() },
  usePathname: jest.fn(),
}));
jest.mock("react-native/Libraries/Utilities/useWindowDimensions", () => ({
  __esModule: true,
  default: jest.fn(),
}));

function run(path: string, breakpoint: string, width: number) {
  jest.mocked(usePathname).mockReturnValue(path);
  jest
    .requireMock("@presentation/theme")
    .useBreakpoint.mockReturnValue(breakpoint);
  jest.mocked(useWindowDimensions).mockReturnValue({
    fontScale: 1,
    height: 900,
    scale: 1,
    width,
  });

  return renderHook(() => useFinancialLayoutViewModel()).result.current;
}

it("SHOULD widen only the Overview on the expanded breakpoint", () => {
  expect(run("/financial/overview", "expanded", 1920).maxWidth).toBe(1344);
  expect(
    run("/financial/categories", "expanded", 1920).maxWidth,
  ).toBeUndefined();
  expect(run("/financial/overview", "medium", 900).maxWidth).toBeUndefined();
  expect(run("/financial/overview", "compact", 390).maxWidth).toBeUndefined();
});

it("SHOULD show the travel mode banner only on the transactions section (spec 145 FR 7)", () => {
  expect(run("/financial/transaction", "compact", 390).showTravelBanner).toBe(
    true,
  );
  expect(run("/financial/categories", "compact", 390).showTravelBanner).toBe(
    false,
  );
  expect(run("/financial/overview", "expanded", 1280).showTravelBanner).toBe(
    false,
  );
});
