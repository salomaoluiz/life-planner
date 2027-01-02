import { fireEvent, render, screen } from "@tests";

import Points from "./";
import { PointsVM, usePointsViewModel } from "./hooks";
import { ME, pointsFixture } from "./mocks/points.fixtures";
import { toPointsUI } from "./models/PointsUIModel";

jest.mock("./hooks");
jest.mock("./components/LedgerBlock/LedgerSection", () => ({
  __esModule: true,
  default: () => null,
}));
jest.mock(
  "react-native-safe-area-context",
  () => jest.requireActual("react-native-safe-area-context/jest/mock").default,
);

const t = ((key: string, params?: Record<string, unknown>) =>
  params ? `${key} ${JSON.stringify(params)}` : key) as never;

function setBreakpoint(value: "compact" | "expanded" | "medium") {
  jest.requireMock("@presentation/theme").useBreakpoint.mockReturnValue(value);
}

function setup(
  breakpoint: "compact" | "expanded",
  overrides: Partial<PointsVM> = {},
  overview = pointsFixture(),
) {
  setBreakpoint(breakpoint);
  const vm = {
    busy: false,
    enabled: overview.enabled,
    errorKey: undefined,
    families: [],
    familyId: "family-1",
    familyName: "Silva",
    highlightedRequestId: undefined,
    isError: false,
    isLoading: false,
    noFamily: false,
    onCancelRequest: jest.fn(),
    onConfirmRequest: jest.fn(),
    onEditGoal: jest.fn(),
    onEditReward: jest.fn(),
    onEmptyLink: jest.fn(),
    onEnable: jest.fn(),
    onNewReward: jest.fn(),
    onOpenLedger: jest.fn(),
    onRedeem: jest.fn(),
    onRefuseRequest: jest.fn(),
    onSelectFamily: jest.fn(),
    onSettings: jest.fn(),
    retry: jest.fn(),
    ui: toPointsUI(overview, t, "en-US"),
    ...overrides,
  } as unknown as PointsVM;

  jest.mocked(usePointsViewModel).mockReturnValue(vm);
  render(<Points />);

  return vm;
}

beforeEach(() => jest.clearAllMocks());

describe.each(["expanded", "compact"] as const)(
  "Points on %s",
  (breakpoint) => {
    it("SHOULD show the balances, the goal, the request AND the rewards", () => {
      setup(breakpoint);

      expect(screen.getByTestId("routines.points.screen")).toBeOnTheScreen();
      expect(
        screen.getByTestId(`routines.points.member.${ME}`),
      ).toBeOnTheScreen();
      expect(
        screen.getByTestId("routines.points.member.user-2"),
      ).toBeOnTheScreen();
      expect(screen.getByTestId("routines.points.goal")).toBeOnTheScreen();
      expect(
        screen.getByTestId("routines.points.request.req-1"),
      ).toBeOnTheScreen();
      expect(
        screen.getByTestId("routines.points.reward.rew-1"),
      ).toBeOnTheScreen();
    });

    it("SHOULD answer a request AND redeem an affordable reward", () => {
      const vm = setup(breakpoint);

      fireEvent.press(
        screen.getByTestId("routines.points.request.req-1.confirm"),
      );
      fireEvent.press(
        screen.getByTestId("routines.points.reward.rew-1.redeem"),
      );

      expect(vm.onConfirmRequest).toHaveBeenCalledWith("req-1");
      expect(vm.onRedeem).toHaveBeenCalledWith("rew-1");
    });

    it("SHOULD show the intro card and no other content WHEN points are off", () => {
      const vm = setup(
        breakpoint,
        {},
        pointsFixture({ enabled: false, goal: undefined, members: [] }),
      );

      fireEvent.press(screen.getByTestId("routines.points.enable"));

      expect(screen.getByTestId("routines.points.intro")).toBeOnTheScreen();
      expect(screen.queryByTestId("routines.points.goal")).toBeNull();
      expect(vm.onEnable).toHaveBeenCalled();
    });

    it("SHOULD show the read-only notice WHEN the family is archived", () => {
      setup(breakpoint, {}, pointsFixture({ readOnly: true }));

      expect(screen.getByTestId("routines.points.readOnly")).toBeOnTheScreen();
      expect(
        screen.queryByTestId("routines.points.reward.rew-1.redeem"),
      ).toBeNull();
    });
  },
);

it("SHOULD open the statement from the phone bar AND a new reward", () => {
  const vm = setup("compact");

  fireEvent.press(screen.getByTestId("routines.points.ledger.link"));
  fireEvent.press(screen.getByTestId("routines.points.reward.new"));

  expect(vm.onOpenLedger).toHaveBeenCalled();
  expect(vm.onNewReward).toHaveBeenCalled();
});

it("SHOULD open the settings AND a new reward from the wide header", () => {
  const vm = setup("expanded");

  fireEvent.press(screen.getByTestId("routines.points.settings"));
  fireEvent.press(screen.getByTestId("routines.points.reward.new"));

  expect(vm.onSettings).toHaveBeenCalled();
  expect(vm.onNewReward).toHaveBeenCalled();
});
