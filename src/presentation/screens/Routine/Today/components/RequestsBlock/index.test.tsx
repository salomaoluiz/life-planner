import { fireEvent, render, screen } from "@tests";

import { RequestCardUI } from "@screens/Routine/Today/models/requestUIModel";

import RequestsBlock from "./index";

function card(id: string): RequestCardUI {
  return {
    acceptA11y: 'Accept "Trash"',
    acceptLabel: "Accept",
    avatarName: "Marina",
    expires: "Expires today 20:00",
    id,
    meta: "Pass · today 20:00",
    note: "Late",
    refuseA11y: 'Refuse "Trash"',
    request: {} as never,
    title: "Marina asks you to take Trash",
  };
}

function setup(
  overrides: Partial<React.ComponentProps<typeof RequestsBlock>> = {},
) {
  const handlers = {
    onAccept: jest.fn(),
    onBack: jest.fn(),
    onRefuse: jest.fn(),
    onUndo: jest.fn(),
  };

  render(
    <RequestsBlock
      busyId={null}
      compact={false}
      items={[card("q-1")]}
      results={[]}
      {...handlers}
      {...overrides}
    />,
  );

  return handlers;
}

it("SHOULD be hidden WHEN there is nothing to show", () => {
  setup({ items: [] });

  expect(screen.queryByTestId("routines.today.requests")).toBeNull();
});

it("SHOULD title the block with the count AND call accept AND refuse with the card", () => {
  const handlers = setup();

  expect(screen.getByTestId("routines.today.requests-title")).toBeOnTheScreen();
  fireEvent.press(screen.getByTestId("routines.today.request.q-1.accept"));
  fireEvent.press(screen.getByTestId("routines.today.request.q-1.refuse"));
  expect(handlers.onAccept).toHaveBeenCalledWith(
    expect.objectContaining({ id: "q-1" }),
  );
  expect(handlers.onRefuse).toHaveBeenCalledWith(
    expect.objectContaining({ id: "q-1" }),
  );
});

it("SHOULD show the result of an accepted request with Undo AND of a refused one with Back", () => {
  const handlers = setup({
    items: [],
    results: [
      {
        id: "q-1",
        message: "It's yours now",
        result: { kind: "accepted", request: {} as never },
      },
      {
        id: "q-2",
        message: "You refused",
        result: { kind: "refused", request: {} as never },
      },
    ],
  });

  fireEvent.press(
    screen.getByTestId("routines.today.request.q-1.result.action"),
  );
  fireEvent.press(
    screen.getByTestId("routines.today.request.q-2.result.action"),
  );
  expect(handlers.onUndo).toHaveBeenCalledWith("q-1");
  expect(handlers.onBack).toHaveBeenCalledWith("q-2");
});

it("SHOULD disable both answers of the card being saved", () => {
  const handlers = setup({ busyId: "q-1" });

  fireEvent.press(screen.getByTestId("routines.today.request.q-1.accept"));
  expect(handlers.onAccept).not.toHaveBeenCalled();
});
