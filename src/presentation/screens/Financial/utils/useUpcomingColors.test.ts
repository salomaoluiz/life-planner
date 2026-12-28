import { renderHook } from "@tests";

import useUpcomingColors from "./useUpcomingColors";

describe("useUpcomingColors", () => {
  it("SHOULD give each origin type a foreground AND a soft background color", () => {
    const { result } = renderHook(() => useUpcomingColors());

    expect(result.current.colorOf("FINANCING")).toEqual(expect.any(String));
    expect(result.current.softOf("GOAL")).toEqual(expect.any(String));
    expect(result.current.colorOf("REINVESTMENT")).toEqual(expect.any(String));
  });
});
