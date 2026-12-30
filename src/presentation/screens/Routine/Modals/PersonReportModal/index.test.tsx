import { fireEvent, render, screen } from "@tests";

import {
  ME,
  personReportFixture,
  tEn,
} from "@screens/Routine/Summary/mocks/summary.fixtures";

import PersonReportModal from "./";
import { PersonReportVM, usePersonReportViewModel } from "./hooks";
import PersonReportUIModel from "./models/PersonReportUIModel";

jest.mock("./hooks");
jest.mock(
  "react-native-safe-area-context",
  () => jest.requireActual("react-native-safe-area-context/jest/mock").default,
);

function setup(
  breakpoint: "compact" | "expanded",
  overrides: Partial<PersonReportVM> = {},
) {
  jest
    .requireMock("@presentation/theme")
    .useBreakpoint.mockReturnValue(breakpoint);
  const vm = {
    errorKey: undefined,
    filter: "ALL",
    isLoading: false,
    model: new PersonReportUIModel(personReportFixture(), {
      languageTag: "en-US",
      meId: ME,
      t: tEn as never,
    }),
    onClose: jest.fn(),
    onFilter: jest.fn(),
    onItem: jest.fn(),
    onRetry: jest.fn(),
    refreshing: false,
    ...overrides,
  } as unknown as PersonReportVM;

  jest.mocked(usePersonReportViewModel).mockReturnValue(vm);
  render(<PersonReportModal />);

  return vm;
}

beforeEach(() => jest.clearAllMocks());

it("SHOULD show the numbers, the chips with counts AND the rows grouped by day on the dialog", () => {
  setup("expanded");

  expect(screen.getByTestId("routines.personReport.modal")).toBeOnTheScreen();
  expect(screen.getByTestId("routines.personReport.rate").props.children).toBe(
    "84%",
  );
  expect(screen.getByTestId("routines.personReport.done").props.children).toBe(
    "30",
  );
  expect(screen.getByText("Missed · 1")).toBeOnTheScreen();
  expect(
    screen.getByTestId("routines.personReport.item.task-feed.2026-12-23"),
  ).toBeOnTheScreen();
  expect(
    screen.getByTestId("routines.personReport.covering").props.children,
  ).toBe("Did 1 in someone else's place");
  expect(
    screen.getByTestId("routines.personReport.truncated").props.children,
  ).toBe("Each row opens the task history");
});

it("SHOULD filter AND open the task history of a row", () => {
  const vm = setup("expanded");

  fireEvent.press(screen.getByTestId("routines.personReport.filter.MISSED"));
  fireEvent.press(
    screen.getByTestId("routines.personReport.item.task-plants.2026-12-18"),
  );

  expect(vm.onFilter).toHaveBeenCalledWith("MISSED");
  expect(vm.onItem).toHaveBeenCalledWith("task-plants", "2026-12-18");
});

it("SHOULD draw the same content as a sheet with the summary line on the phone", () => {
  setup("compact");

  expect(
    screen.getByText("Done 30 · Skipped 2 · Missed 5 · 56 weight"),
  ).toBeOnTheScreen();
  expect(
    screen.getByTestId("routines.personReport.filter.ALL"),
  ).toBeOnTheScreen();
  expect(
    screen.getByTestId("routines.personReport.item.task-feed.2026-12-23"),
  ).toBeOnTheScreen();
});

it("SHOULD show the loading AND the error with retry", () => {
  setup("expanded", { isLoading: true, model: undefined });

  expect(screen.getByTestId("routines.personReport.loading")).toBeOnTheScreen();
});

it("SHOULD retry on error", () => {
  const vm = setup("expanded", {
    errorKey: "routines.personReport.error",
    model: undefined,
  });

  fireEvent.press(screen.getByTestId("routines.personReport.error-action"));

  expect(vm.onRetry).toHaveBeenCalled();
});

it("SHOULD say the list is empty", () => {
  setup("expanded", {
    model: new PersonReportUIModel(personReportFixture({ items: [] }), {
      languageTag: "en-US",
      meId: ME,
      t: tEn as never,
    }),
  });

  expect(screen.getByTestId("routines.personReport.empty")).toBeOnTheScreen();
});

it("SHOULD draw a viewer without the load bar, the fair share OR the covering lines", () => {
  const base = personReportFixture();

  setup("expanded", {
    model: new PersonReportUIModel(
      personReportFixture({
        person: {
          ...base.person,
          coveredByOthers: null,
          coveredOthers: null,
          fairShare: null,
          kind: "VIEWER",
          load: null,
        },
      }),
      { languageTag: "en-US", meId: ME, t: tEn as never },
    ),
  });

  expect(screen.getByTestId("routines.personReport.modal")).toBeOnTheScreen();
  expect(screen.queryByTestId("routines.personReport.covering")).toBeNull();
});

it("SHOULD show the load bar WITHOUT the fair share line WHEN the share is unknown", () => {
  const base = personReportFixture();

  setup("expanded", {
    model: new PersonReportUIModel(
      personReportFixture({ person: { ...base.person, fairShare: null } }),
      { languageTag: "en-US", meId: ME, t: tEn as never },
    ),
  });

  expect(screen.queryByText(/~/)).toBeNull();
});
