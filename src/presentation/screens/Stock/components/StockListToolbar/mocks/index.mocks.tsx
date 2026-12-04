import { render } from "@tests";

import StockListToolbar, { StockListToolbarProps } from "../";

function setup(
  props: Partial<StockListToolbarProps> = {},
  vmOverrides: Record<string, unknown> = {},
) {
  const vm = vmMock(vmOverrides);
  render(
    <StockListToolbar
      hasContent
      title="Stock"
      vm={vm as never}
      wide
      {...props}
    />,
  );

  return vm;
}

function vmMock(overrides: Record<string, unknown> = {}) {
  return {
    activeFilter: "ALL",
    categoryIds: [],
    categoryOptions: [],
    filterOptions: [
      { count: 1, labelKey: "stock.list.filter.all", value: "ALL" },
    ],
    locationIds: [],
    locationOptions: [],
    onAddPress: jest.fn(),
    onCatalogPress: jest.fn(),
    onFilterChange: jest.fn(),
    onGroupPress: jest.fn(),
    onOpenCategorySheet: jest.fn(),
    onOpenLocationSheet: jest.fn(),
    onOpenMore: jest.fn(),
    onOpenSort: jest.fn(),
    onScanPress: jest.fn(),
    onSearchChange: jest.fn(),
    readOnly: false,
    search: "",
    sort: "EXPIRATION",
    sortOptions: [
      { labelKey: "stock.list.sort.expiration", value: "EXPIRATION" },
    ],
    ...overrides,
  };
}

export { setup };
