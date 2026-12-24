import { fireEvent, render, screen } from "@tests";

import TemplateCard from "./index";

function setup(props: Partial<React.ComponentProps<typeof TemplateCard>> = {}) {
  const onUse = jest.fn();
  const onMenu = jest.fn();

  render(
    <TemplateCard
      color="#B45309"
      icon="dog"
      meta="8 tasks · from the app"
      name="Dog care"
      onUse={onUse}
      preview="A, B, C and 5 more"
      testID="card"
      tint="#FFF4E0"
      useLabel="Use template"
      useTestID="card-use"
      variant="grid"
      {...props}
    />,
  );

  return { onMenu, onUse };
}

it("SHOULD draw the web card with its name, meta, preview AND a Use template button", () => {
  const { onUse } = setup();

  expect(screen.getByTestId("card-name")).toHaveTextContent("Dog care");
  expect(screen.getByTestId("card-meta")).toHaveTextContent(/8 tasks/);
  expect(screen.getByTestId("card-preview")).toHaveTextContent(/and 5 more/);

  fireEvent.press(screen.getByTestId("card-use"));

  expect(onUse).toHaveBeenCalled();
});

it("SHOULD draw a kebab inside the menu slot of a saved template", () => {
  const onMenu = jest.fn();

  setup({
    menu: (anchor) => <>{anchor}</>,
    menuLabel: "Actions of Dog care",
    menuTestID: "card-menu",
    onMenu,
  });

  fireEvent.press(screen.getByTestId("card-menu"));

  expect(onMenu).toHaveBeenCalled();
});

it("SHOULD make the whole phone card the target", () => {
  const { onUse } = setup({ variant: "tap" });

  fireEvent.press(screen.getByTestId("card-use"));

  expect(onUse).toHaveBeenCalled();
});

it("SHOULD draw the phone row of a saved template with the meta AND the kebab", () => {
  setup({ menuTestID: "card-menu", onMenu: jest.fn(), variant: "row" });

  expect(screen.getByTestId("card-meta")).toBeTruthy();
  expect(screen.getByTestId("card-menu")).toBeTruthy();
});
