import { translations } from "@presentation/i18n/translations";

import { taskFixture } from "../../mocks/fixtures";
import TaskRowUIModel from "./TaskRowUIModel";

const members = new Map([
  ["u-1", { name: "Ana" }],
  ["u-2", { name: "Bia" }],
]);

function build(assigneeIds: string[], isFamily = true) {
  return new TaskRowUIModel(taskFixture({ assigneeIds }), {
    isFamily,
    languageTag: "en-US",
    members,
    t: ((key: string) =>
      key
        .split(".")
        .reduce<unknown>(
          (node, part) => (node as Record<string, unknown>)?.[part],
          translations["en-US"].translation,
        ) as string) as never,
  });
}

it("SHOULD join the frequency and the time", () => {
  expect(build(["u-1"]).summary).toBe("Mon, Wed, Fri · 20:00");
});

it("SHOULD read any member, one person AND several", () => {
  expect(build([]).assigneeMode).toBe("any");
  expect(build(["u-1"]).assigneeMode).toBe("one");
  expect(build(["u-1", "u-2"]).assigneeMode).toBe("several");
  expect(build(["u-1", "u-2"]).people.map((person) => person.name)).toEqual([
    "Ana",
    "Bia",
  ]);
});

it("SHOULD skip an assignee that is no longer a member", () => {
  expect(build(["u-1", "gone"]).people).toHaveLength(1);
});

it("SHOULD show no assignee at all on a personal routine", () => {
  const model = build(["u-1"], false);

  expect(model.assigneeMode).toBe("none");
  expect(model.people).toEqual([]);
});
