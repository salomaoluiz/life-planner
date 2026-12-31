import fs from "fs";
import path from "path";

const root = path.resolve(__dirname, "..");
const literal = /#[0-9a-fA-F]{3,8}\b|\brgba?\(/;

function walk(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return walk(full);
    return /\.(ts|tsx)$/.test(entry.name) ? [full] : [];
  });
}

it("SHOULD NOT hard-code colors in src/presentation (only theme/constants and the category palette may)", () => {
  const offenders = walk(root)
    .filter(
      (file) =>
        !file.includes(`${path.sep}theme${path.sep}constants${path.sep}`),
    )
    // User-facing category palette (spec 013), also in colorLiteralIgnores.
    .filter(
      (file) =>
        !file.endsWith(`${path.sep}constants${path.sep}categoryColors.ts`),
    )
    // User-facing card palette (spec 026), also in colorLiteralIgnores.
    .filter(
      (file) => !file.endsWith(`${path.sep}constants${path.sep}cardColors.ts`),
    )
    // Stored stock category and location colors (spec 125), also in colorLiteralIgnores.
    .filter(
      (file) =>
        !file.endsWith(
          `${path.sep}constants${path.sep}stockCatalogAppearance.ts`,
        ),
    )
    // Stored trip cover colors (spec 143), also in colorLiteralIgnores.
    .filter(
      (file) => !file.endsWith(`${path.sep}constants${path.sep}tripCover.ts`),
    )
    // Stored place category colors (spec 149), also in colorLiteralIgnores.
    .filter(
      (file) => !file.endsWith(`${path.sep}constants${path.sep}placeColors.ts`),
    )
    // Fixed checklist group colors (spec 155), also in colorLiteralIgnores.
    .filter(
      (file) =>
        !file.endsWith(`${path.sep}constants${path.sep}checklistColors.ts`),
    )
    // Fixed packing category colors (spec 156), also in colorLiteralIgnores.
    .filter(
      (file) =>
        !file.endsWith(`${path.sep}constants${path.sep}packingColors.ts`),
    )
    // Stored routine colors and the fixture of a stored routine (spec 173), also in colorLiteralIgnores.
    .filter(
      (file) =>
        !file.endsWith(`${path.sep}constants${path.sep}routineAppearance.ts`),
    )
    // Group tints of the ready-made routine templates (spec 184), also in colorLiteralIgnores.
    .filter(
      (file) =>
        !file.endsWith(`${path.sep}constants${path.sep}templateAppearance.ts`),
    )
    // Fixed colors of the rooms and maintenance design (spec 185), also in colorLiteralIgnores.
    .filter(
      (file) =>
        !file.endsWith(`${path.sep}constants${path.sep}roomAppearance.ts`),
    )
    // Fixed colors of the stock consumption design (spec 186), also in colorLiteralIgnores.
    .filter(
      (file) =>
        !file.endsWith(`${path.sep}constants${path.sep}stockAppearance.ts`),
    )
    // Fixed colors of the routine linked expenses design (spec 187), also in colorLiteralIgnores.
    .filter(
      (file) =>
        !file.endsWith(`${path.sep}constants${path.sep}expenseAppearance.ts`),
    )
    .filter(
      (file) =>
        !file.endsWith(
          `${path.sep}Routine${path.sep}mocks${path.sep}fixtures.ts`,
        ),
    )
    .filter(
      (file) => !/\.test\.tsx?$|\.mocks\.tsx?$|\.fixture\.tsx?$/.test(file),
    )
    .filter((file) => literal.test(fs.readFileSync(file, "utf8")));

  expect(offenders).toEqual([]);
});
