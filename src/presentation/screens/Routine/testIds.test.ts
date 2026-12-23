import routineTestIds from "./testIds";

function collect(value: unknown, found: string[] = []): string[] {
  if (typeof value === "string") {
    found.push(value);
  } else if (typeof value === "function") {
    found.push(value("sample" as never));
  } else if (value && typeof value === "object") {
    Object.values(value).forEach((item) => collect(item, found));
  }

  return found;
}

it("SHOULD NOT repeat a test id", () => {
  const ids = collect(routineTestIds);

  expect(new Set(ids).size).toBe(ids.length);
});

it("SHOULD keep the module ids under routines.<screen>.<element>", () => {
  const ids = collect({ ...routineTestIds, nav: undefined });

  ids.forEach((id) => expect(id).toMatch(/^routines\.[a-z]+\./));
});

it("SHOULD build the parametrized ids", () => {
  expect(routineTestIds.form.swatch("#4F5BD5")).toBe(
    "routines.form.swatches-swatch-#4F5BD5",
  );
  expect(routineTestIds.task.weekday(3)).toBe("routines.task.weekday.3");
});
