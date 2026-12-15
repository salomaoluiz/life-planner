import { render, screen } from "@tests";

import useTripWeather from "@screens/Travel/hooks/useTripWeather";

import { weatherFixture } from "../../mocks/fixtures";
import travelTestIds from "../../testIds";
import WeatherHint from "./";

jest.mock("@screens/Travel/hooks/useTripWeather");

function setup(data = weatherFixture()) {
  jest.mocked(useTripWeather).mockReturnValue({ data } as never);
  render(<WeatherHint tripId="trip-1" />);
}

beforeEach(() => jest.clearAllMocks());

describe("WeatherHint (spec 158 FR 26)", () => {
  it("SHOULD hint at the rain AND the cold from the forecast days", () => {
    const base = weatherFixture();

    setup({
      ...base,
      days: [{ ...(base.days[0] as object), min: 6 } as never, base.days[1]],
    });

    expect(screen.getByTestId(travelTestIds.weather.packingHint)).toBeTruthy();
    expect(screen.getByText(/travel\.weather\.hint\.rain_one/)).toBeTruthy();
    expect(screen.getByText(/travel\.weather\.hint\.cold/)).toBeTruthy();
  });

  it("SHOULD say nothing for typical days only OR without weather", () => {
    const base = weatherFixture();

    setup({ ...base, days: [base.days[2]] });
    expect(screen.queryByTestId(travelTestIds.weather.packingHint)).toBeNull();
  });
});
