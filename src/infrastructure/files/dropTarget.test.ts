import { act, renderHook } from "@testing-library/react-native";

import { useDropTarget } from "./dropTarget";

class FakeElement {
  listeners: Record<string, (event: unknown) => void> = {};
  removeEventListener = jest.fn();
  addEventListener(name: string, fn: (event: unknown) => void) {
    this.listeners[name] = fn;
  }
}

beforeEach(() => {
  (global as unknown as { HTMLElement: unknown }).HTMLElement = FakeElement;
});

function fakeNode() {
  const node = new FakeElement();

  return { listeners: node.listeners, node };
}

describe("useDropTarget", () => {
  it("SHOULD attach nothing WHEN the node is not a DOM element (a device)", () => {
    const { result } = renderHook(() => useDropTarget(jest.fn()));

    act(() => result.current.setNode({}));

    expect(result.current.isOver).toBe(false);
  });

  it("SHOULD track the hover AND hand the dropped files over", () => {
    const onFiles = jest.fn();
    const { listeners, node } = fakeNode();
    const preventDefault = jest.fn();
    const file = { name: "a.pdf", size: 1, type: "application/pdf" } as File;

    global.URL.createObjectURL = jest.fn(() => "blob:1");

    const { result } = renderHook(() => useDropTarget(onFiles));

    act(() => result.current.setNode(node));
    act(() => listeners.dragover({ preventDefault }));
    expect(result.current.isOver).toBe(true);

    act(() => listeners.dragleave({}));
    expect(result.current.isOver).toBe(false);

    act(() =>
      listeners.drop({ dataTransfer: { files: [file] }, preventDefault }),
    );
    expect(onFiles).toHaveBeenCalledWith([
      expect.objectContaining({ name: "a.pdf" }),
    ]);

    act(() => listeners.drop({ dataTransfer: { files: [] }, preventDefault }));
    expect(onFiles).toHaveBeenCalledTimes(1);
  });

  it("SHOULD ignore a drop without a data transfer", () => {
    const onFiles = jest.fn();
    const { listeners, node } = fakeNode();
    const { result } = renderHook(() => useDropTarget(onFiles));

    act(() => result.current.setNode(node));
    act(() => listeners.drop({ preventDefault: jest.fn() }));

    expect(onFiles).not.toHaveBeenCalled();
  });
});
