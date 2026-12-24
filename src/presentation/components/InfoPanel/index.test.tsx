import { StyleSheet } from "react-native";

import { render, screen } from "@tests";

import { lightTheme } from "@presentation/theme/provider";

import InfoPanel from "./index";

function style(testID: string) {
  return StyleSheet.flatten(screen.getByTestId(testID).props.style);
}

const props = {
  lines: ["• one", "• two"],
  note: "Expires today",
  testID: "info",
  title: "What changes",
};

it("SHOULD be radius 16, padding 16x18, gap 8 with 13/800 title, 13/600 lines AND a warning note", () => {
  render(<InfoPanel {...props} />);

  expect(style("info")).toEqual(
    expect.objectContaining({
      backgroundColor: lightTheme.colors.background,
      borderRadius: 16,
      gap: 8,
      paddingHorizontal: 18,
      paddingVertical: 16,
    }),
  );
  expect(style("info-title")).toEqual(
    expect.objectContaining({ fontSize: 13, fontWeight: "800" }),
  );
  expect(style("info-line-1")).toEqual(
    expect.objectContaining({ fontSize: 13, fontWeight: "600" }),
  );
  expect(style("info-note")).toEqual(
    expect.objectContaining({
      color: lightTheme.colors.warning,
      fontSize: 12,
      fontWeight: "700",
    }),
  );
  expect(screen.getByTestId("info-line-0").props.children).toBe("• one");
});

it("SHOULD be radius 14, padding 12x14, gap 6 WHEN compact AND skip the note when absent", () => {
  render(<InfoPanel {...props} compact note={undefined} />);

  expect(style("info")).toEqual(
    expect.objectContaining({
      borderRadius: 14,
      gap: 6,
      paddingHorizontal: 14,
      paddingVertical: 12,
    }),
  );
  expect(screen.queryByTestId("info-note")).toBeNull();
});
