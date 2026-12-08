import { useEffect, useRef, useState } from "react";

import { fromBrowserFile } from "./browserFile";
import type { PickedAttachment } from "./types";

// Web only: files dropped on the element handed to `setNode` (`ref={setNode}`). On a device the node is not an
// HTMLElement and nothing is attached.
function useDropTarget(onFiles: (files: PickedAttachment[]) => void): {
  isOver: boolean;
  setNode: (node: unknown) => void;
} {
  const [node, setNode] = useState<unknown>(null);
  const [isOver, setIsOver] = useState(false);
  const handler = useRef(onFiles);

  handler.current = onFiles;

  useEffect(() => {
    if (typeof HTMLElement === "undefined" || !(node instanceof HTMLElement)) {
      return undefined;
    }

    function over(event: DragEvent) {
      event.preventDefault();
      setIsOver(true);
    }
    function leave() {
      setIsOver(false);
    }
    function drop(event: DragEvent) {
      event.preventDefault();
      setIsOver(false);

      const files = Array.from(event.dataTransfer?.files ?? []);

      if (files.length > 0) {
        handler.current(files.map(fromBrowserFile));
      }
    }

    node.addEventListener("dragover", over);
    node.addEventListener("dragleave", leave);
    node.addEventListener("drop", drop);

    return () => {
      node.removeEventListener("dragover", over);
      node.removeEventListener("dragleave", leave);
      node.removeEventListener("drop", drop);
    };
  }, [node]);

  return { isOver, setNode };
}

export { useDropTarget };
