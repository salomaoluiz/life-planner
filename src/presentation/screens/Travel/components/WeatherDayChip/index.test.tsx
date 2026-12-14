import { render, screen } from "@tests";

import useTripWeather from "@screens/Travel/hooks/useTripWeather";

import { weatherFixture } from "../../mocks/fixtures";
import WeatherDayChip from "./";

jest.mock("@screens/Travel/hooks/useTripWeather");

function setup(date: string, data = weatherFixture()) {
  jest.mocked(useTripWeather).mockReturnValue({ data } as never);
  render(<WeatherDayChip date={date} tripId="trip-1" />);
}

beforeEach(() => jest.clearAllMocks());

describe("WeatherDayChip (spec 158 FR 25)", () => {
  it("SHOULD show the temperatures AND the rain chance of a forecast day", () => {
    setup("2027-04-12");

    expect(screen.getByText("15° / 10° · 80%")).toBeTruthy();
  });

  it("SHOULD mark a typical day with ~ AND leave the rain out", () => {
    setup("2027-04-14");

    expect(screen.getByText("~14° / ~7°")).toBeTruthy();
  });

  it("SHOULD show nothing for a day without weather", () => {
    setup("2030-01-01");

    expect(screen.toJSON()).toBeNull();
  });
});
