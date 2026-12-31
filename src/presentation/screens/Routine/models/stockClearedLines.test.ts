import { stockClearedUI } from "./stockClearedLines";

function t(key: string, params?: Record<string, unknown>) {
  return params ? `${key} ${JSON.stringify(params)}` : key;
}

it("SHOULD give nothing WHEN no link was dropped", () => {
  expect(stockClearedUI([], t)).toBeNull();
});

it("SHOULD list a line per task with its items AND count the tasks in the title (AC: 2 cleared links list both)", () => {
  const result = stockClearedUI(
    [
      { itemName: "Dog food", taskId: "t-1", taskName: "Feed the dog" },
      { itemName: "Leash", taskId: "t-1", taskName: "Feed the dog" },
      { itemName: "Brush", taskId: "t-2", taskName: "Groom" },
    ],
    t,
  );

  expect(result?.title).toBe('routines.toast.stockCleared_other {"count":2}');
  expect(result?.lines).toEqual([
    {
      taskId: "t-1",
      text: 'routines.move.stockCleared {"item":"Dog food, Leash","task":"Feed the dog"}',
    },
    {
      taskId: "t-2",
      text: 'routines.move.stockCleared {"item":"Brush","task":"Groom"}',
    },
  ]);
});

it("SHOULD use the singular title for one task", () => {
  expect(
    stockClearedUI(
      [{ itemName: "Dog food", taskId: "t-1", taskName: "Feed" }],
      t,
    )?.title,
  ).toBe('routines.toast.stockCleared_one {"count":1}');
});
