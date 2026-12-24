import { routineTemplateKeys } from "./routineTemplateKeys";

it("SHOULD keep every key under the routineTemplates root", () => {
  expect(routineTemplateKeys.all()).toEqual(["routineTemplates"]);
  expect(routineTemplateKeys.detail("t-1")).toEqual([
    "routineTemplates",
    "detail",
    "t-1",
  ]);
  expect(routineTemplateKeys.list("pt-BR")).toEqual([
    "routineTemplates",
    "list",
    "pt-BR",
  ]);
});
