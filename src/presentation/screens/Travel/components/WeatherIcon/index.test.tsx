import { render, screen } from "@tests";

import WeatherIcon, { ICONS } from "./index";

describe("WeatherIcon (spec 158)", () => {
  it("SHOULD have an icon for each of the 9 conditions", () => {
    expect(Object.keys(ICONS)).toHaveLength(9);
    expect(new Set(Object.values(ICONS)).size).toBe(9);
  });

  it("SHOULD render the icon of the condition", () => {
    render(<WeatherIcon condition="RAIN" testID="icon" />);

    expect(screen.getByTestId("icon")).toBeTruthy();
  });
});
