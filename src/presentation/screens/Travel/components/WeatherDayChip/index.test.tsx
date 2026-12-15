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

    expect(screen.getByText("Lisbon · 15° / 10° · 80%")).toBeTruthy();
  });

  it("SHOULD mark a typical day with ~ AND leave the rain out", () => {
    setup("2027-04-14");

    expect(screen.getByText("Porto · ~14° / ~7°")).toBeTruthy();
  });

  it("SHOULD name the city of the day WHEN the trip has days in several cities", () => {
    setup("2027-04-13");

    expect(screen.getByText("Porto · 18° / 11° · 10%")).toBeTruthy();
  });

  it("SHOULD leave the city out WHEN every day is in the same city", () => {
    const base = weatherFixture();

    setup("2027-04-12", {
      ...base,
      days: base.days.map((day) => ({ ...day, destinationId: "d-1" })),
    });

    expect(screen.getByText("15° / 10° · 80%")).toBeTruthy();
  });

  it("SHOULD show nothing for a day without weather", () => {
    setup("2030-01-01");

    expect(screen.toJSON()).toBeNull();
  });
});
