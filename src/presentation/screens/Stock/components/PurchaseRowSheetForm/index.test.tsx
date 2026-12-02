import { fireEvent, render, screen } from "@tests";

import { StockUnits } from "@domain/entities/stock/StockEntity";
import { SheetState } from "@screens/Stock/models/purchaseSheet";

import PurchaseRowSheetForm, { PurchaseRowSheetFormProps } from "./index";

const sheet: SheetState = {
  description: "Produto 7891234567895",
  expiration: "",
  isNew: true,
  priceCents: 0,
  priceInput: "UNIT",
  quantity: "1",
  rowId: "row-1",
  unit: StockUnits.UNIT,
};
const onChange = jest.fn();
const testIds = {
  expiration: "t.expiration",
  name: "t.name",
  notice: "t.notice",
  price: "t.price",
  priceType: "t.priceType",
  quantity: "t.quantity",
};

function setup(props?: Partial<PurchaseRowSheetFormProps>) {
  render(
    <PurchaseRowSheetForm
      currency="BRL"
      onChange={onChange}
      sheet={sheet}
      testIds={testIds}
      {...props}
    />,
  );
}

beforeEach(() => jest.clearAllMocks());

it("SHOULD NOT show the name WHEN the row has an item", () => {
  setup();

  expect(screen.queryByTestId("t.name")).toBeNull();
  expect(screen.getByTestId("t.quantity")).toBeTruthy();
});

it("SHOULD show the name focused WITH its text selected AND the helper WHEN there is a hint", () => {
  setup({ nameHint: "Digite o nome", showName: true });

  const name = screen.getByTestId("t.name");

  expect(name.props.autoFocus).toBe(true);
  expect(name.props.selectTextOnFocus).toBe(true);
  expect(screen.getByText("Digite o nome")).toBeTruthy();
});

it("SHOULD report each typed field", () => {
  setup({ showName: true });

  fireEvent.changeText(screen.getByTestId("t.name"), "Biscoito");
  fireEvent.changeText(screen.getByTestId("t.quantity"), "2");
  fireEvent.changeText(screen.getByTestId("t.expiration"), "20/12/2026");

  expect(onChange).toHaveBeenCalledWith({ description: "Biscoito" });
  expect(onChange).toHaveBeenCalledWith({ quantity: "2" });
  expect(onChange).toHaveBeenCalledWith({ expiration: "20/12/2026" });
});

it("SHOULD show the notice AND the last price line", () => {
  setup({
    lastPriceLine: "Último preço: R$ 4,89 em 12/11",
    notice: "Já estava no carrinho: somamos +1 (agora 3).",
  });

  expect(
    screen.getByText("Já estava no carrinho: somamos +1 (agora 3)."),
  ).toBeTruthy();
  expect(screen.getByText("Último preço: R$ 4,89 em 12/11")).toBeTruthy();
});

it("SHOULD render the same fields WITH two columns", () => {
  setup({ columns: 2 });

  expect(screen.getByTestId("t.price")).toBeTruthy();
  expect(screen.getByTestId("t.expiration")).toBeTruthy();
});
