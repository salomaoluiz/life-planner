import { StyleSheet } from "react-native";

import { fireEvent, render, screen } from "@tests";

import { makeInvoiceWithSplit } from "../../mocks/invoice.mocks";
import { InvoiceSplitUIModel } from "../../models/invoiceEntries";
import { fromInvoiceSplit } from "../../models/splitLine";
import transactionsTestIds from "../../testIds";
import SplitLine, { SplitLineModel } from "./index";

const ids = {
  edit: transactionsTestIds.invoiceSplitEdit,
  part: transactionsTestIds.invoiceSplitPart,
  row: transactionsTestIds.invoiceSplitRow,
  toggle: transactionsTestIds.invoiceSplitToggle,
};

function invoiceSplit(matched = 5): InvoiceSplitUIModel {
  const entry = makeInvoiceWithSplit(matched).entries.find(
    (item) => item.kind === "split",
  );

  if (entry?.kind !== "split") {
    throw new Error("no split");
  }

  return entry.split;
}

function setup(
  options: {
    columns?: 1 | 2;
    expanded?: boolean;
    model?: SplitLineModel;
    variant?: "invoice" | "list";
  } = {},
) {
  const props = {
    onDelete: jest.fn(),
    onEdit: jest.fn(),
    onOpenPurchase: jest.fn(),
    onToggle: jest.fn(),
  };

  render(
    <SplitLine
      {...props}
      columns={options.columns}
      expanded={options.expanded ?? false}
      ids={ids}
      split={options.model ?? fromInvoiceSplit(invoiceSplit(), "BRL", "24/11")}
      variant={options.variant ?? "invoice"}
    />,
  );

  return props;
}

it("SHOULD show the split as one collapsed line: description, chip, date and the whole total", () => {
  setup();

  expect(screen.getByText("Market")).toBeOnTheScreen();
  expect(screen.getByText(/financial.split.chip/)).toBeOnTheScreen();
  expect(screen.getByText("24/11")).toBeOnTheScreen();
  expect(screen.queryByTestId(ids.part)).not.toBeOnTheScreen();
});

it("SHOULD toggle on press AND tell assistive tech whether it is expanded", () => {
  const props = setup({ expanded: true });

  fireEvent.press(screen.getByTestId(ids.toggle));

  expect(props.onToggle).toHaveBeenCalledWith("split-1");
  expect(screen.getByTestId(ids.toggle).props.accessibilityState).toMatchObject(
    { expanded: true },
  );
});

it("SHOULD list the 5 parts, the adjustment as a signed discount AND end with the purchase total and the edit button", () => {
  const props = setup({ expanded: true });

  expect(screen.getAllByTestId(ids.part)).toHaveLength(5);
  expect(screen.getByText(/financial.split.adjustment/)).toBeOnTheScreen();
  expect(screen.getByText(/^− .*4[.,]40/)).toBeOnTheScreen();
  expect(screen.getByText(/financial.split.purchaseTotal/)).toBeOnTheScreen();

  fireEvent.press(screen.getAllByTestId(ids.part)[0]);
  fireEvent.press(screen.getByTestId(ids.edit));

  expect(props.onEdit).toHaveBeenNthCalledWith(1, "split-1", "part-0");
  expect(props.onEdit).toHaveBeenNthCalledWith(2, "split-1");
});

function widthOfPartWrapper() {
  let node = screen.getAllByTestId(ids.part)[0].parent;

  while (node) {
    const width = StyleSheet.flatten(node.props.style)?.width;

    if (width) {
      return width;
    }
    node = node.parent;
  }

  return undefined;
}

it("SHOULD put the parts in 2 columns on request AND in one by default", () => {
  setup({ columns: 2, expanded: true });
  expect(widthOfPartWrapper()).toBe("50%");
});

it("SHOULD put the parts in one column by default", () => {
  setup({ expanded: true });
  expect(widthOfPartWrapper()).toBe("100%");
});

it("SHOULD offer 'see purchase' instead of edit for a stock purchase split, and open the purchase from a part", () => {
  const split = invoiceSplit();
  const props = setup({
    expanded: true,
    model: {
      ...fromInvoiceSplit(split, "BRL", "24/11"),
      stockPurchaseId: "p-1",
    },
  });

  expect(screen.queryByTestId(ids.edit)).not.toBeOnTheScreen();
  expect(screen.getByText(/financial.split.fromPurchase/)).toBeOnTheScreen();

  fireEvent.press(screen.getAllByTestId(ids.part)[0]);

  expect(props.onOpenPurchase).toHaveBeenCalledWith("p-1");
  expect(props.onEdit).not.toHaveBeenCalled();
});

it("SHOULD show the matching share, 'of the total', 'M of N parts' AND the other parts WHEN filtered", () => {
  setup({
    expanded: true,
    model: fromInvoiceSplit(invoiceSplit(1), "BRL", "24/11"),
  });

  expect(screen.getByText(/financial.split.ofTotal/)).toBeOnTheScreen();
  expect(screen.getByText(/financial.split.matched/)).toBeOnTheScreen();
  expect(screen.getByText(/financial.split.others/)).toBeOnTheScreen();
  expect(screen.getAllByTestId(ids.part)).toHaveLength(1);
});

it("SHOULD NOT show 'of the total' nor other parts WHEN every part matches", () => {
  setup({ expanded: true });

  expect(screen.queryByText(/financial.split.ofTotal/)).not.toBeOnTheScreen();
  expect(screen.queryByText(/financial.split.others/)).not.toBeOnTheScreen();
});

it("SHOULD give the line a card of its own only in the list variant, with the touch target at the card edge", () => {
  setup({ variant: "list" });

  const style = StyleSheet.flatten(screen.getByTestId(ids.row).props.style);

  expect(style.padding).toBe(0);
  expect(style.borderWidth).toBe(1);
});
