import { fireEvent, screen } from "@tests";

import { defaultProps, setup } from "./mocks/index.mocks";

it("SHOULD forward plain typing AND show the counter", () => {
  setup({ value: "hi" });

  expect(screen.getByText("2 / 500")).toBeTruthy();

  fireEvent.changeText(screen.getByTestId("mention"), "hi there");

  expect(defaultProps.onChange).toHaveBeenCalledWith("hi there");
});

it("SHOULD open the members except me WHEN an @ is typed", () => {
  setup({ value: "hi @" });

  expect(screen.getByTestId("mention.option.u-ana")).toBeTruthy();
  expect(screen.getByTestId("mention.option.u-bia")).toBeTruthy();
  expect(screen.queryByTestId("mention.option.u-me")).toBeNull();
});

it("SHOULD filter the options by what follows the @", () => {
  setup({ value: "@An" });

  expect(screen.getByTestId("mention.option.u-ana")).toBeTruthy();
  expect(screen.queryByTestId("mention.option.u-bia")).toBeNull();
});

it("SHOULD write the token WHEN an option is picked", () => {
  setup({ value: "hi @" });

  fireEvent.press(screen.getByTestId("mention.option.u-ana"));

  expect(defaultProps.onChange).toHaveBeenCalledWith("hi @{u-ana} ");
});

it("SHOULD open the list with the @ Mention button AND pick at the end", () => {
  setup({ value: "hello" });

  expect(screen.queryByTestId("mention.option.u-ana")).toBeNull();

  fireEvent.press(screen.getByTestId("mention.mention"));
  fireEvent.press(screen.getByTestId("mention.option.u-bia"));

  expect(defaultProps.onChange).toHaveBeenCalledWith("hello @{u-bia} ");
});

it("SHOULD count a mention as @ plus the name AND show the name in the field", () => {
  setup({ value: "@{u-ana}" });

  expect(screen.getByText("4 / 500")).toBeTruthy();
  expect(screen.getByTestId("mention").props.value).toBe("@Ana");
});

it("SHOULD keep the token WHEN the text around a mention is edited", () => {
  setup({ value: "@{u-ana}" });

  fireEvent.changeText(screen.getByTestId("mention"), "@Ana ok");

  expect(defaultProps.onChange).toHaveBeenCalledWith("@{u-ana} ok");
});

it("SHOULD have no button AND no list WHEN there are no members (personal)", () => {
  setup({ members: undefined, value: "@" });

  expect(screen.queryByTestId("mention.mention")).toBeNull();
  expect(screen.queryByTestId("mention.options")).toBeNull();
});

it("SHOULD cut the text at the limit", () => {
  setup({ maxLength: 5 });

  fireEvent.changeText(screen.getByTestId("mention"), "abcdefgh");

  expect(defaultProps.onChange).toHaveBeenCalledWith("abcde");
});
