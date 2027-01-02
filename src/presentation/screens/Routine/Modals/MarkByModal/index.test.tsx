import { fireEvent, render, screen } from "@tests";

import MarkByModal from "./";
import { MarkByVM, useMarkByViewModel } from "./hooks";

jest.mock("./hooks");

function setup(overrides: Partial<MarkByVM> = {}) {
  const vm = {
    commentError: undefined,
    commentField: {
      counterLabel: (count: number) => `${count} / 500`,
      formerLabel: "Former member",
      helper: "Becomes the first comment",
      label: "Comment (optional)",
      maxLength: 500,
      meId: "u-1",
      members: [{ id: "u-2", name: "Marina" }],
      mentionLabel: "@ Mention",
      names: {},
      onChange: jest.fn(),
      placeholder: "Write",
      value: "",
    },
    errorKey: undefined,
    hint: "Done by Marina · marked by you",
    isLoading: false,
    isSaving: false,
    members: [
      { isSelf: true, name: "You", userId: "u-1" },
      { isSelf: false, name: "Marina", userId: "u-2" },
    ],
    onCancel: jest.fn(),
    onSelect: jest.fn(),
    onSubmit: jest.fn(),
    selected: "u-2",
    subtitle: "Walk the dog · Mon 21",
    ...overrides,
  } as unknown as MarkByVM;

  jest.mocked(useMarkByViewModel).mockReturnValue(vm);
  render(<MarkByModal />);

  return vm;
}

it("SHOULD list the members, pick one AND mark done", () => {
  const vm = setup();

  fireEvent.press(screen.getByTestId("routines.markBy.option.u-1"));
  fireEvent.press(screen.getByTestId("routines.markBy.submit"));

  expect(screen.getByText("routines.markBy.title")).toBeOnTheScreen();
  expect(screen.getByText("Marina")).toBeOnTheScreen();
  expect(screen.getByText("Done by Marina · marked by you")).toBeOnTheScreen();
  expect(vm.onSelect).toHaveBeenCalledWith("u-1");
  expect(vm.onSubmit).toHaveBeenCalledTimes(1);
});

it("SHOULD cancel", () => {
  const vm = setup();

  fireEvent.press(screen.getByTestId("routines.markBy.cancel"));

  expect(vm.onCancel).toHaveBeenCalledTimes(1);
});

it("SHOULD show a skeleton WHILE the members load AND a refusal message", () => {
  setup({ isLoading: true, members: [] });
  expect(screen.queryByText("Marina")).toBeNull();
  screen.unmount();

  setup({ errorKey: "routines.errors.MARK_DONE_BY_INVALID" });
  expect(
    screen.getByText("routines.errors.MARK_DONE_BY_INVALID"),
  ).toBeOnTheScreen();
});

it("SHOULD show the optional comment field AND its refusal under it (spec 190)", () => {
  const vm = setup({ commentError: "routines.errors.COMMENT_INVALID" });

  fireEvent.changeText(screen.getByTestId("routines.markBy.comment"), "Thanks");

  expect(vm.commentField.onChange).toHaveBeenCalledWith("Thanks");
  expect(screen.getByText("routines.errors.COMMENT_INVALID")).toBeOnTheScreen();
});
