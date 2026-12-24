import { fireEvent, render, screen } from "@tests";

import { useBreakpoint } from "@presentation/theme";

import NoticesModal from "./";
import { NoticesVM, useNoticesViewModel } from "./hooks";

jest.mock("./hooks");
jest.mock("@presentation/i18n", () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

const notices = {
  muted: false,
  quiet: { end: "07:00", start: "22:00" },
  routine: { id: "r-1", name: "Casa", ownerName: "Silva", ownerType: "FAMILY" },
  timeZone: "America/Sao_Paulo",
  types: [
    { enabled: true, type: "ROUTINE_REMINDER" },
    { enabled: false, type: "ROUTINE_ALERT" },
  ],
  upcoming: [],
};

function setup(overrides: Partial<NoticesVM> = {}) {
  const vm = {
    empty: false,
    errorKey: undefined,
    isLoading: false,
    muted: false,
    notices,
    onClose: jest.fn(),
    onMute: jest.fn(),
    onRetry: jest.fn(),
    onSettings: jest.fn(),
    rows: [
      {
        dueDate: "2026-12-24",
        greyed: false,
        key: "a",
        sub: "any member",
        taskId: "t-1",
        time: "Today 19:00",
        title: "Water the plants",
      },
      {
        dueDate: "2026-12-26",
        greyed: true,
        key: "b",
        sub: "in quiet hours",
        taskId: "t-2",
        time: "Sat 26 06:30",
        title: "Sweep",
      },
    ],
    saveFailed: false,
    tileColor: undefined,
    tileIcon: "home",
    ...overrides,
  } as unknown as NoticesVM;

  jest.mocked(useNoticesViewModel).mockReturnValue(vm);
  render(<NoticesModal />);

  return vm;
}

it("SHOULD list the types AND the rows, strike the type that is off AND mute on toggle", () => {
  jest.mocked(useBreakpoint).mockReturnValue("expanded");
  const vm = setup();

  expect(screen.getByTestId("routines.notices.chips")).toBeOnTheScreen();
  expect(
    screen.getByTestId("routines.notices.chip.ROUTINE_REMINDER"),
  ).toBeOnTheScreen();
  expect(
    screen.getByTestId("routines.notices.chip.ROUTINE_ALERT-label").props.style,
  ).toEqual(expect.objectContaining({ textDecorationLine: "line-through" }));
  expect(screen.getByText("Water the plants")).toBeOnTheScreen();
  expect(screen.getByText("any member")).toBeOnTheScreen();
  expect(
    screen.getByTestId("routines.notices.row.t-2.2026-12-26"),
  ).toBeOnTheScreen();
  expect(screen.getByText("routines.notices.upcomingFoot")).toBeOnTheScreen();

  fireEvent(screen.getByTestId("routines.notices.mute"), "valueChange", true);

  expect(vm.onMute).toHaveBeenCalledWith(true);
});

it("SHOULD open the settings AND close the dialog", () => {
  jest.mocked(useBreakpoint).mockReturnValue("expanded");
  const vm = setup();

  fireEvent.press(screen.getByTestId("routines.notices.settingsLink"));
  fireEvent.press(screen.getByTestId("routines.notices.screen-close"));

  expect(vm.onSettings).toHaveBeenCalledTimes(1);
  expect(vm.onClose).toHaveBeenCalledTimes(1);
});

it("SHOULD show the muted state instead of the rows", () => {
  jest.mocked(useBreakpoint).mockReturnValue("expanded");
  setup({ muted: true, rows: [] });

  expect(screen.getByTestId("routines.notices.muted")).toBeOnTheScreen();
  expect(screen.queryByText("Water the plants")).toBeNull();
});

it("SHOULD show the empty state", () => {
  jest.mocked(useBreakpoint).mockReturnValue("expanded");
  setup({ empty: true, rows: [] });

  expect(screen.getByTestId("routines.notices.empty")).toBeOnTheScreen();
});

it("SHOULD show the loading skeleton, AND the error with its retry", () => {
  jest.mocked(useBreakpoint).mockReturnValue("expanded");
  setup({ isLoading: true });
  expect(screen.getByTestId("routines.notices.loading")).toBeOnTheScreen();
});

it("SHOULD show the read error AND retry", () => {
  jest.mocked(useBreakpoint).mockReturnValue("expanded");
  const vm = setup({ errorKey: "routines.notices.error", notices: undefined });

  fireEvent.press(screen.getByText("routines.notices.retry"));

  expect(screen.getByTestId("routines.notices.error")).toBeOnTheScreen();
  expect(vm.onRetry).toHaveBeenCalledTimes(1);
});

it("SHOW the save failure", () => {
  jest.mocked(useBreakpoint).mockReturnValue("expanded");
  setup({ saveFailed: true });

  expect(screen.getByText("routines.notices.saveError")).toBeOnTheScreen();
});

it("SHOULD be a sheet with the switch in the header, the short chips AND the time zone line on the phone", () => {
  jest.mocked(useBreakpoint).mockReturnValue("compact");
  const vm = setup();

  expect(
    screen.getByText("routines.notices.chipShort.ROUTINE_REMINDER"),
  ).toBeOnTheScreen();
  expect(screen.getByText("routines.notices.tzLine")).toBeOnTheScreen();
  expect(screen.getByText("routines.notices.muteHintShort")).toBeOnTheScreen();

  fireEvent(screen.getByTestId("routines.notices.mute"), "valueChange", true);

  expect(vm.onMute).toHaveBeenCalledWith(true);
});
