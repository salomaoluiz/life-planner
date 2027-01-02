import { fireEvent, render, screen } from "@tests";

import { routineFixture } from "../mocks/fixtures";
import Routines from "./";
import { RoutinesListVM, useRoutinesListViewModel } from "./hooks";
import RoutineCardUIModel from "./models/RoutineCardUIModel";

jest.mock("./hooks");
jest.mock(
  "react-native-safe-area-context",
  () => jest.requireActual("react-native-safe-area-context/jest/mock").default,
);

const members = new Map([["u-2", { name: "Bia" }]]);

function card(overrides = {}) {
  return new RoutineCardUIModel(routineFixture(overrides), {
    members,
    selfId: "u-1",
    showOwner: true,
    t: ((key: string) => key) as never,
  });
}

function setup(overrides: Partial<RoutinesListVM> = {}) {
  const vm = {
    actionError: undefined,
    archived: false,
    archivedCount: 1,
    canLoadMore: false,
    cards: [card()],
    chips: [
      {
        id: "all",
        label: "All",
        testID: "routines.list.chip-all",
        value: "ALL",
      },
      {
        id: "personal",
        label: "Personal",
        testID: "routines.list.chip-personal",
        value: "u-1",
      },
    ],
    deleting: undefined,
    errorKey: undefined,
    filter: "ALL",
    groupTiles: [
      {
        color: "#B45309",
        count: "2 templates",
        icon: "paw",
        key: "PET",
        label: "Pet",
        testID: "routines.list.emptyGroup.PET",
        tint: "#FFF4E0",
      },
    ],
    hasNoRoutines: false,
    isEmpty: false,
    isLoading: false,
    isLoadingMore: false,
    isMutating: false,
    onArchivedToggle: jest.fn(),
    onCardPress: jest.fn(),
    onDeleteCancel: jest.fn(),
    onDeleteConfirm: jest.fn(),
    onDeletePress: jest.fn(),
    onFilterChange: jest.fn(),
    onGroupTile: jest.fn(),
    onLoadMore: jest.fn(),
    onNewPress: jest.fn(),
    onReactivate: jest.fn(),
    onRetry: jest.fn(),
    onScratch: jest.fn(),
    onTemplatesPress: jest.fn(),
    showChips: true,
    ...overrides,
  } as unknown as RoutinesListVM;

  jest.mocked(useRoutinesListViewModel).mockReturnValue(vm);
  render(<Routines />);

  return vm;
}

beforeEach(() => jest.clearAllMocks());

it("SHOULD show the cards, the owner chips AND the archived link", () => {
  const vm = setup();

  expect(screen.getByTestId("routines.list.card.r-1")).toBeOnTheScreen();
  expect(screen.getByTestId("routines.list.chip-all")).toBeOnTheScreen();
  expect(screen.getByTestId("routines.list.archived-link")).toBeOnTheScreen();

  fireEvent.press(screen.getByTestId("routines.list.card.r-1"));
  fireEvent.press(screen.getByTestId("routines.list.new"));
  fireEvent.press(screen.getByTestId("routines.list.archived-link"));
  fireEvent.press(screen.getByTestId("routines.list.chip-personal"));

  expect(vm.onCardPress).toHaveBeenCalledWith("r-1");
  expect(vm.onNewPress).toHaveBeenCalled();
  expect(vm.onArchivedToggle).toHaveBeenCalled();
  expect(vm.onFilterChange).toHaveBeenCalledWith("u-1");
});

it("SHOULD hide the chips WHEN there is one owner AND the archived link WHEN nothing is archived", () => {
  setup({ archivedCount: 0, chips: [], showChips: false });

  expect(screen.queryByTestId("routines.list.chips")).toBeNull();
  expect(screen.queryByTestId("routines.list.archived-link")).toBeNull();
});

it("SHOULD show the skeleton WHILE loading AND the error with a retry", () => {
  setup({ isLoading: true });
  expect(screen.getByTestId("routines.list.loading")).toBeOnTheScreen();
  screen.unmount();

  const vm = setup({ errorKey: "routines.list.error" });
  fireEvent.press(screen.getByText("common.actions.tryAgain"));
  expect(screen.getByTestId("routines.list.error")).toBeOnTheScreen();
  expect(vm.onRetry).toHaveBeenCalled();
});

it("SHOULD invite the user to create a routine WHEN there is none", () => {
  const vm = setup({ cards: [], isEmpty: true });

  expect(screen.getByText("routines.list.emptyTitle")).toBeOnTheScreen();
  fireEvent.press(screen.getByText("routines.list.new", { exact: true }));
  expect(vm.onNewPress).toHaveBeenCalled();
});

it("SHOULD say the archived list is empty WITHOUT the create invitation", () => {
  setup({ archived: true, cards: [], isEmpty: true });

  expect(screen.getByText("routines.list.emptyArchived")).toBeOnTheScreen();
  expect(screen.queryByText("routines.list.emptyTitle")).toBeNull();
});

it("SHOULD offer Reactivate AND Delete on an archived routine, but not on a read-only family", () => {
  const vm = setup({
    archived: true,
    cards: [card({ archivedAt: "2026-12-01T00:00:00Z" })],
  });

  fireEvent.press(screen.getByTestId("routines.list.card-reactivate.r-1"));
  fireEvent.press(screen.getByTestId("routines.list.card-delete.r-1"));

  expect(vm.onReactivate).toHaveBeenCalledWith("r-1");
  expect(vm.onDeletePress).toHaveBeenCalledWith("r-1");
  screen.unmount();

  setup({
    archived: true,
    cards: [card({ archivedAt: "2026-12-01T00:00:00Z", readOnly: true })],
  });
  expect(screen.queryByTestId("routines.list.card-delete.r-1")).toBeNull();
  expect(screen.getByTestId("routines.list.read-only-badge")).toBeOnTheScreen();
});

it("SHOULD load more, show an action error AND confirm a delete", () => {
  const vm = setup({
    actionError: "routines.errors.ROUTINE_NAME_TAKEN",
    canLoadMore: true,
    deleting: {
      comments: 0,
      marks: 12,
      routine: routineFixture({ name: "House", taskCount: 2 }),
    },
  });

  fireEvent.press(screen.getByText("routines.list.loadMore"));
  fireEvent.press(screen.getByTestId("routines.detail.delete-confirm"));

  expect(
    screen.getByText("routines.errors.ROUTINE_NAME_TAKEN"),
  ).toBeOnTheScreen();
  expect(
    screen.getByText(
      'routines.delete.messageWithMarks {"count":2,"marks":12,"name":"House"}',
    ),
  ).toBeOnTheScreen();
  expect(vm.onLoadMore).toHaveBeenCalled();
  expect(vm.onDeleteConfirm).toHaveBeenCalled();
});

it("SHOULD show the Templates button next to New routine (spec 184)", () => {
  const vm = setup();

  fireEvent.press(screen.getByTestId("routines.list.templates"));

  expect(vm.onTemplatesPress).toHaveBeenCalled();
});

it("SHOULD show the group tiles AND the two buttons WHEN the user has no routine at all (spec 184)", () => {
  const vm = setup({ cards: [], hasNoRoutines: true, isEmpty: true });

  expect(screen.getByTestId("routines.list.empty")).toBeOnTheScreen();
  expect(screen.getByText("routines.empty.title")).toBeOnTheScreen();

  fireEvent.press(screen.getByTestId("routines.list.emptyGroup.PET"));
  fireEvent.press(screen.getByTestId("routines.list.emptyScratch"));
  fireEvent.press(screen.getByTestId("routines.list.emptyTemplates"));

  expect(vm.onGroupTile).toHaveBeenCalledWith("PET");
  expect(vm.onScratch).toHaveBeenCalled();
  expect(vm.onTemplatesPress).toHaveBeenCalled();
});

it("SHOULD keep the 173 empty card WHEN only archived routines exist (spec 184)", () => {
  setup({ cards: [], hasNoRoutines: false, isEmpty: true });

  expect(screen.getByText("routines.list.emptyTitle")).toBeOnTheScreen();
  expect(screen.queryByTestId("routines.list.emptyGroup.PET")).toBeNull();
});
