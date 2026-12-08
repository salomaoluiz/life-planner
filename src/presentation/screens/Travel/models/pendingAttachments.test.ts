import {
  setPendingAttachments,
  takePendingAttachments,
} from "./pendingAttachments";

const file = { name: "a.pdf", size: 1, type: "application/pdf", uri: "u" };

it("SHOULD hand the files of a booking over once", () => {
  setPendingAttachments("b-1", [file]);

  expect(takePendingAttachments("b-1")).toEqual([file]);
  expect(takePendingAttachments("b-1")).toEqual([]);
});

it("SHOULD keep nothing for an empty pick", () => {
  setPendingAttachments("b-2", []);

  expect(takePendingAttachments("b-2")).toEqual([]);
});
