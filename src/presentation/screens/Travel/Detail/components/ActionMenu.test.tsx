import { fireEvent, render, screen } from "@tests";

import useIsWideLayout from "@presentation/hooks/useIsWideLayout";

import ActionMenu from "./ActionMenu";

jest.mock("@presentation/hooks/useIsWideLayout");

const items = [
  {
    key: "a",
    label: "A",
    onPress: jest.fn(),
    selected: true,
    testID: "item-a",
  },
  { key: "b", label: "B", onPress: jest.fn(), testID: "item-b" },
];

function setup(wide: boolean) {
  jest.mocked(useIsWideLayout).mockReturnValue(wide);
  const onClose = jest.fn();

  render(
    <ActionMenu
      anchor={<></>}
      closeLabel="close"
      items={items}
      onClose={onClose}
      title="Menu"
      visible
    />,
  );

  return onClose;
}

beforeEach(() => jest.clearAllMocks());

it.each([true, false])(
  "SHOULD close AND run the item pressed (wide: %s)",
  (wide) => {
    const onClose = setup(wide);

    fireEvent.press(screen.getByTestId("item-b"));

    expect(onClose).toHaveBeenCalled();
    expect(items[1].onPress).toHaveBeenCalled();
  },
);
