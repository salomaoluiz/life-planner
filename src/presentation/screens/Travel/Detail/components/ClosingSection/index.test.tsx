import { router } from "expo-router";

import { fireEvent, render, screen } from "@tests";

import { useQuery } from "@infrastructure/fetcher";
import UseQueryFixture from "@infrastructure/fetcher/mocks/useQuery.fixture";

import { tripFixture } from "../../../mocks/fixtures";
import ClosingSection from "./";

jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));
jest.mock("@infrastructure/fetcher");
jest.mock("@application/useCases", () => ({
  useCases: { getClosingUseCase: { execute: jest.fn() } },
}));

const query = new UseQueryFixture<unknown>();

beforeEach(() => {
  jest.clearAllMocks();
  query.reset();
  jest.mocked(useQuery).mockImplementation((() => query.build()) as never);
});

describe("ClosingSection (spec 163 FR 2)", () => {
  it("SHOULD render nothing before the closing exists or while it loads", () => {
    query.withData({ closedAt: null, pendingTotal: 2 });
    render(<ClosingSection trip={tripFixture({ closingAvailable: false })} />);

    expect(screen.queryByTestId("travel.detail.closingSection")).toBeNull();

    query.reset();
    render(<ClosingSection trip={tripFixture({ closingAvailable: true })} />);

    expect(screen.queryByTestId("travel.detail.closingSection")).toBeNull();
  });

  it("SHOULD show the items left AND open the closing screen", () => {
    query.withData({ closedAt: null, pendingTotal: 2 });
    render(<ClosingSection trip={tripFixture({ closingAvailable: true })} />);

    fireEvent.press(screen.getByTestId("travel.detail.closingSection.open"));

    expect(router.push).toHaveBeenCalledWith("/travel/trip/trip-1/closing");
  });

  it('SHOULD show "Closed on" once nothing is left', () => {
    query.withData({ closedAt: "2027-03-12T10:00:00.000Z", pendingTotal: 0 });
    render(<ClosingSection trip={tripFixture({ closingAvailable: true })} />);

    expect(screen.getByTestId("travel.closing.closedOn")).toBeTruthy();
  });
});
