import { fireEvent, screen } from "@tests";

import stockTestIds from "../../testIds";
import { setup } from "./mocks/index.mocks";

it("SHOULD keep the wide layout: sort and group in the header, no more button", () => {
  setup({ wide: true });

  expect(screen.getByTestId(stockTestIds.sortButton)).toBeOnTheScreen();
  expect(screen.getByTestId(stockTestIds.groupButton)).toBeOnTheScreen();
  expect(screen.getByTestId(stockTestIds.catalogButton)).toBeOnTheScreen();
  expect(screen.queryByTestId(stockTestIds.moreActions)).toBeNull();
  expect(
    screen.getByTestId(`${stockTestIds.categoryFilter}-label`).props
      .numberOfLines,
  ).toBeUndefined();
});

it("SHOULD put sort beside the search and one-line filters WHEN compact", () => {
  const vm = setup({ wide: false });

  fireEvent.press(screen.getByTestId(stockTestIds.sortButton));
  fireEvent.press(screen.getByTestId(stockTestIds.moreActions));

  expect(vm.onOpenSort).toHaveBeenCalled();
  expect(vm.onOpenMore).toHaveBeenCalled();
  expect(screen.queryByTestId(stockTestIds.groupButton)).toBeNull();
  expect(
    screen.getByTestId(`${stockTestIds.categoryFilter}-label`).props
      .numberOfLines,
  ).toBe(1);
});

it("SHOULD show only the header WHEN there is no content", () => {
  setup({ hasContent: false, wide: false });

  expect(screen.getByTestId(stockTestIds.moreActions)).toBeOnTheScreen();
  expect(screen.queryByTestId(stockTestIds.sortButton)).toBeNull();
  expect(screen.queryByTestId(stockTestIds.search)).toBeNull();
});
