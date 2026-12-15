import { render, screen } from "@tests";

import { TripStatus } from "@domain/entities/travel/TripEntities";
import useTripWeather from "@screens/Travel/hooks/useTripWeather";

import { tripFixture, weatherFixture } from "../../mocks/fixtures";
import travelTestIds from "../../testIds";
import WeatherDayLines from "./";

jest.mock("@screens/Travel/hooks/useTripWeather");
jest.mock("@screens/Travel/models/tripDates", () => ({
  ...jest.requireActual("@screens/Travel/models/tripDates"),
  localToday: () => "2027-04-12",
}));

function setup(
  data = weatherFixture(),
  trip = tripFixture({ status: TripStatus.IN_PROGRESS }),
) {
  jest.mocked(useTripWeather).mockReturnValue({ data } as never);
  render(<WeatherDayLines trip={trip} />);
}

beforeEach(() => jest.clearAllMocks());

describe("WeatherDayLines (spec 158 FR 23)", () => {
  it("SHOULD say today with the city AND tomorrow while the trip is in progress", () => {
    setup();

    expect(screen.getByTestId(travelTestIds.weather.panelLines)).toBeTruthy();
    expect(screen.getByText(/travel\.weather\.panel\.todayRain/)).toBeTruthy();
    expect(
      screen.getByText(/travel\.weather\.panel\.tomorrowRain/),
    ).toBeTruthy();
  });

  it("SHOULD not ask for the weather WHEN the trip is not in progress", () => {
    setup(
      weatherFixture(),
      tripFixture({
        endDate: "2027-06-10",
        startDate: "2027-06-01",
        status: TripStatus.PLANNING,
      }),
    );

    expect(jest.mocked(useTripWeather)).toHaveBeenCalledWith("trip-1", {
      enabled: false,
    });
  });

  it("SHOULD say nothing WHEN both days have no weather", () => {
    setup(weatherFixture({ days: [] }));

    expect(screen.queryByTestId(travelTestIds.weather.panelLines)).toBeNull();
  });
});
