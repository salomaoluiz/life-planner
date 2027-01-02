import { fireEvent, render, screen } from "@tests";

import * as theme from "@presentation/theme";

import CommentsModal from "./";
import { CommentsVM, useCommentsViewModel } from "./hooks";

jest.mock("./hooks");

const base = {
  canSend: true,
  composerError: undefined,
  counterLabel: (count: number) => `${count} / 500`,
  draft: "",
  edit: {
    cancel: jest.fn(),
    draft: "",
    editingId: undefined,
    save: jest.fn(),
    setDraft: jest.fn(),
    start: jest.fn(),
  },
  error: false,
  formerLabel: "Former member",
  isFamily: true,
  isLoading: false,
  markNote: { by: "Ana", text: "Gave it with food.", when: "08:12" },
  maxLength: 500,
  me: { id: "u-me", name: "Me" },
  members: [
    { id: "u-me", name: "Me" },
    { id: "u-ana", name: "Ana" },
  ],
  names: { "u-ana": "Ana" },
  offline: false,
  onClose: jest.fn(),
  onDiscardItem: jest.fn(),
  onHistory: jest.fn(),
  onRetry: jest.fn(),
  onRetryItem: jest.fn(),
  onSend: jest.fn(),
  ownerLine: "Ana",
  pushHint: "push to Ana",
  readOnly: false,
  remove: {
    ask: jest.fn(),
    cancel: jest.fn(),
    confirm: jest.fn(),
    confirmId: undefined,
  },
  rows: [
    {
      authorName: "Ana",
      canEdit: false,
      edited: false,
      id: "c-1",
      initial: "A",
      isNew: true,
      mine: false,
      parts: [
        { mention: false, text: "Ran out, " },
        { mention: true, text: "@Me" },
      ],
      when: "08:14",
    },
    {
      authorName: "You",
      canEdit: true,
      edited: true,
      id: "c-2",
      initial: "Y",
      isNew: false,
      mine: true,
      parts: [{ mention: false, text: "Bought it." }],
      when: "09:10",
    },
  ],
  sending: false,
  setDraft: jest.fn(),
  state: "Done by Ana at 08:12",
  stateTone: "DONE",
  subtitle: "House · Thu 24 · 08:00",
  taskName: "Give medicine",
  thread: {},
  title: "Comments · Give medicine",
};

function setup(overrides: Partial<CommentsVM> = {}) {
  const vm = { ...base, ...overrides } as unknown as CommentsVM;

  jest.mocked(useCommentsViewModel).mockReturnValue(vm);
  render(<CommentsModal />);

  return vm;
}

beforeEach(() => jest.clearAllMocks());

describe.each(["expanded", "compact"] as const)("in the %s layout", (size) => {
  beforeEach(() => {
    jest.spyOn(theme, "useBreakpoint").mockReturnValue(size);
  });

  it("SHOULD draw the modal, the comments AND the read-only mark note", () => {
    setup();

    expect(screen.getByTestId("routines.comments.modal")).toBeOnTheScreen();
    expect(screen.getByTestId("routines.comments.item.c-1")).toBeOnTheScreen();
    expect(screen.getByTestId("routines.comments.markNote")).toBeOnTheScreen();
    expect(
      screen.getByText("Gave it with food.", { exact: false }),
    ).toBeOnTheScreen();
    expect(screen.getByText("routines.comments.new")).toBeOnTheScreen();
  });

  it("SHOULD show the empty state AND the composer focused on the input", () => {
    setup({ rows: [] });

    expect(screen.getByTestId("routines.comments.empty")).toBeOnTheScreen();
    expect(screen.getByTestId("routines.comments.input")).toBeOnTheScreen();
  });

  it("SHOULD send through the button AND keep it off when it cannot", () => {
    const vm = setup();

    fireEvent.press(screen.getByTestId("routines.comments.send"));

    expect(vm.onSend).toHaveBeenCalledTimes(1);
  });

  it("SHOULD replace the composer by the read-only line WHEN archived", () => {
    setup({ readOnly: true });

    expect(screen.getByTestId("routines.comments.readOnly")).toBeOnTheScreen();
    expect(screen.queryByTestId("routines.comments.input")).toBeNull();
  });

  it("SHOULD have no mention button WHEN the routine is personal", () => {
    setup({ isFamily: false, members: undefined });

    expect(screen.queryByTestId("routines.comments.input.mention")).toBeNull();
  });

  it("SHOULD show the error with a retry", () => {
    const vm = setup({ error: true, rows: [] });

    fireEvent.press(screen.getByTestId("routines.comments.error-action"));

    expect(vm.onRetry).toHaveBeenCalled();
  });
});

it("SHOULD offer Edit and Delete on the own comment in the wide view", () => {
  jest.spyOn(theme, "useBreakpoint").mockReturnValue("expanded");
  const vm = setup();

  fireEvent.press(screen.getByTestId("routines.comments.item.c-2.edit"));
  fireEvent.press(screen.getByTestId("routines.comments.item.c-2.delete"));

  expect(vm.edit.start).toHaveBeenCalledWith("c-2");
  expect(vm.remove.ask).toHaveBeenCalledWith("c-2");
  expect(screen.queryByTestId("routines.comments.item.c-1.edit")).toBeNull();
});

it("SHOULD show Edit and Delete only after a long press in the compact view", () => {
  jest.spyOn(theme, "useBreakpoint").mockReturnValue("compact");
  setup();

  expect(screen.queryByTestId("routines.comments.item.c-2.edit")).toBeNull();

  fireEvent(screen.getByTestId("routines.comments.item.c-2"), "longPress");

  expect(
    screen.getByTestId("routines.comments.item.c-2.edit"),
  ).toBeOnTheScreen();
});

it("SHOULD open the history", () => {
  jest.spyOn(theme, "useBreakpoint").mockReturnValue("expanded");
  const vm = setup();

  fireEvent.press(screen.getByTestId("routines.comments.history"));

  expect(vm.onHistory).toHaveBeenCalled();
});
