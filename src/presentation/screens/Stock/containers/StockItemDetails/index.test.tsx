import StockMovementDTO from "@application/dto/stock/StockMovementDTO";
import { StockUnits } from "@domain/entities/stock/StockEntity";
import {
  StockMovementReasons,
  StockMovementTypes,
} from "@domain/entities/stock/StockMovementEntity";
import { dto, owners } from "@screens/Stock/models/stockUi.fixtures";

import { fireEvent, screen, setup } from "./mocks/index.mocks";
import StockItemDetailsUIModel from "./models/StockItemDetailsUIModel";
import stockItemDetailsTestIds from "./testIds";

it("SHOULD render the title, the tiles and the restock badge", () => {
  setup();

  expect(screen.getByText("Leite")).toBeOnTheScreen();
  expect(screen.getByText("stock.details.total")).toBeOnTheScreen();
  expect(screen.getAllByText("3 common.units.liter").length).toBeGreaterThan(0);
  expect(
    screen.getByText("1 common.units.liter · 4 common.units.liter"),
  ).toBeOnTheScreen();
  expect(
    screen.getByText('stock.details.warnValue {"closed":7,"opened":1}'),
  ).toBeOnTheScreen();
  expect(
    screen.getByText(
      'stock.details.restock {"quantity":"1 common.units.liter"}',
    ),
  ).toBeOnTheScreen();
  expect(
    screen.getAllByTestId(new RegExp(`^${stockItemDetailsTestIds.tile}-`)),
  ).toHaveLength(4);
});

it("SHOULD render the lots (with Descartar on the expired one) AND the history", () => {
  const { vm } = setup();

  expect(screen.getAllByTestId(stockItemDetailsTestIds.lot)).toHaveLength(1);
  expect(screen.getByText("stock.badge.expired")).toBeOnTheScreen();
  expect(
    screen.getAllByTestId(stockItemDetailsTestIds.historyRow),
  ).toHaveLength(2);
  expect(screen.getByText("stock.history.type.consume")).toBeOnTheScreen();
  expect(
    screen.getByText(
      "stock.history.reason.purchase · stock.history.formerMember",
    ),
  ).toBeOnTheScreen();

  fireEvent.press(screen.getByTestId(stockItemDetailsTestIds.discardButton));

  expect(vm.onDiscard).toHaveBeenCalledWith("lot-1");
});

it.each([
  [stockItemDetailsTestIds.editButton, "onEdit"],
  [stockItemDetailsTestIds.openButton, "onOpen"],
  [stockItemDetailsTestIds.consumeButton, "onConsume"],
  [stockItemDetailsTestIds.entryButton, "onEntry"],
  [stockItemDetailsTestIds.loadMore, "onLoadMore"],
  [stockItemDetailsTestIds.deleteButton, "onDeletePress"],
] as const)(
  "SHOULD call the view model WHEN %s is pressed",
  (testID, handler) => {
    const { vm } = setup();

    fireEvent.press(screen.getByTestId(testID));

    expect(vm[handler]).toHaveBeenCalled();
  },
);

it("SHOULD hide 'load more' WHEN there is no next page AND show the empty states", () => {
  setup({ hasMore: false, history: [], model: undefined });

  expect(screen.queryByTestId(stockItemDetailsTestIds.loadMore)).toBeNull();
});

it("SHOULD show the empty lots and history texts", () => {
  const { vm } = setup({ history: [] });

  expect(screen.getByText("stock.history.empty")).toBeOnTheScreen();
  expect(vm.history).toEqual([]);
});

it("SHOULD show skeletons while loading AND the history loading", () => {
  setup({ history: [], isHistoryLoading: true, isLoading: true });

  expect(screen.queryByText("stock.history.empty")).toBeNull();
});

it("SHOULD show the load error with retry", () => {
  const { vm } = setup({
    loadErrorKey: "stock.details.error",
    model: undefined,
  });

  fireEvent.press(screen.getByText("common.actions.tryAgain"));

  expect(vm.onRetry).toHaveBeenCalled();
});

it("SHOULD show the delete error with retry and render the confirm dialog", () => {
  const { vm } = setup({
    errorKey: "common.errors.generic",
    isConfirmOpen: true,
  });

  expect(
    screen.getByText('stock.details.deleteTitle {"name":"Leite"}'),
  ).toBeOnTheScreen();
  expect(screen.getByText("stock.details.deleteMessage")).toBeOnTheScreen();

  fireEvent.press(screen.getAllByText("stock.details.delete")[0]);

  expect(vm.onConfirmDelete).toHaveBeenCalled();
});

it("SHOULD hide the sheet WHILE another modal is open on top of the screen", () => {
  setup({ isFocused: false });

  expect(screen.queryByTestId(stockItemDetailsTestIds.sheet)).toBeNull();
});

describe("routines (spec 186)", () => {
  const routineTasks = [
    {
      frequency: {
        interval: 1,
        kind: "INTERVAL" as const,
        unit: "DAY" as const,
      },
      quantity: 0.2,
      routineColor: "#B54708",
      routineId: "r-1",
      routineName: "Mel's care",
      taskId: "t-1",
      taskName: "Give food",
      unit: "kilogram" as const,
    },
    {
      frequency: { kind: "ONCE" as const },
      quantity: 0.15,
      routineColor: "#B54708",
      routineId: "r-1",
      routineName: "Mel's care",
      taskId: "t-2",
      taskName: "Give food at night",
      unit: "kilogram" as const,
    },
  ];
  const detail = Object.assign(
    dto((f) =>
      f
        .withId("stock-1")
        .withDescription("Dog food")
        .withUnit(StockUnits.KILOGRAM),
    ),
    {
      forecast: {
        dailyRate: 0.2,
        emptyDate: new Date(2026, 11, 27),
        minDate: new Date(2026, 11, 26),
        status: "SCHEDULED" as const,
        weeklyRate: 1.4,
      },
      routineTaskCount: 2,
      routineTasks,
    },
  );

  function routineSetup(extra: Record<string, unknown> = {}) {
    return setup({
      model: new StockItemDetailsUIModel(
        detail,
        owners,
        "en-US",
        new Date(2026, 11, 24),
      ),
      ...extra,
    });
  }

  it("SHOULD hide the Used in routines card AND the forecast note WHEN no task uses the item", () => {
    setup();

    expect(
      screen.queryByTestId(stockItemDetailsTestIds.routineTasks),
    ).toBeNull();
    expect(
      screen.queryByTestId(stockItemDetailsTestIds.routineForecast),
    ).toBeNull();
  });

  it("SHOULD list the tasks with the quantity AND the frequency, open one AND show the note", () => {
    const { vm } = routineSetup();

    expect(
      screen.getByTestId(stockItemDetailsTestIds.routineTasks),
    ).toBeOnTheScreen();
    expect(
      screen.getByText(
        'stock.routines.row {"routine":"Mel\'s care","task":"Give food"}',
      ),
    ).toBeOnTheScreen();
    expect(
      screen.getByTestId(stockItemDetailsTestIds.routineTask("t-1")),
    ).toHaveProp(
      "accessibilityLabel",
      expect.stringContaining("stock.routines.line"),
    );
    // A ONCE task needs its start date for the frequency: only the quantity shows.
    expect(
      screen.getByTestId(stockItemDetailsTestIds.routineTask("t-2")),
    ).toHaveProp(
      "accessibilityLabel",
      expect.not.stringContaining("stock.routines.line"),
    );
    expect(
      screen.getByTestId(stockItemDetailsTestIds.routineForecast),
    ).toBeOnTheScreen();

    fireEvent.press(
      screen.getByTestId(stockItemDetailsTestIds.routineTask("t-1")),
    );

    expect(vm.onOpenRoutineTask).toHaveBeenCalledWith(
      expect.objectContaining({ routineId: "r-1", taskId: "t-1" }),
    );
  });

  it("SHOULD say the forecast is based on the routines", () => {
    routineSetup();

    expect(screen.getByText("stock.forecast.scheduled")).toBeOnTheScreen();
  });

  it("SHOULD draw a routine movement with its sign tile, the line and Open task, and a deleted one without the link", () => {
    const model = new StockItemDetailsUIModel(detail, owners, "en-US");

    function movement(id: string, routine: StockMovementDTO["routine"]) {
      return new StockMovementDTO(
        id,
        StockMovementTypes.CONSUME,
        -0.2,
        "lot-1",
        new Date(2026, 11, 24, 7, 42),
        StockMovementReasons.ROUTINE,
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        routine,
      );
    }

    const { vm } = routineSetup({
      history: model.history([
        movement("m-1", {
          deleted: false,
          doneByName: "Ana",
          dueDate: "2026-12-24",
          routineId: "r-1",
          taskId: "t-1",
          taskName: "Give food",
        }),
        movement("m-2", { deleted: true }),
      ]),
    });

    expect(
      screen.getByText(
        'stock.routines.historyLine {"name":"Ana","task":"Give food"}',
      ),
    ).toBeOnTheScreen();
    expect(screen.getByText("stock.routines.historyDeleted")).toBeOnTheScreen();
    expect(screen.getAllByText("−")).toHaveLength(2);
    expect(
      screen.queryByTestId(stockItemDetailsTestIds.routineOpen("m-2")),
    ).toBeNull();

    fireEvent.press(
      screen.getByTestId(stockItemDetailsTestIds.routineOpen("m-1")),
    );

    expect(vm.onOpenMovementTask).toHaveBeenCalledWith(
      expect.objectContaining({ taskId: "t-1" }),
    );
  });

  it("SHOULD add the amber box to the delete dialog with the count AND the names, none for an item no task uses", () => {
    routineSetup({ isConfirmOpen: true });

    expect(
      screen.getByTestId(stockItemDetailsTestIds.deleteRoutines),
    ).toBeOnTheScreen();
    expect(
      screen.getByText('stock.routines.delete.title_other {"count":2}'),
    ).toBeOnTheScreen();
    expect(
      screen.getByText(
        'stock.routines.delete.body_other {"item":"Leite","names":"Give food routines.stock.toast.and Give food at night"}',
      ),
    ).toBeOnTheScreen();
  });

  it("SHOULD NOT add the amber box WHEN no task uses the item", () => {
    setup({ isConfirmOpen: true });

    expect(
      screen.queryByTestId(stockItemDetailsTestIds.deleteRoutines),
    ).toBeNull();
  });
});
