import { StyleSheet, Text } from "react-native";

import { render, screen } from "@tests";

import SurfaceBlock from "./index";

function style() {
  return StyleSheet.flatten(screen.getByTestId("block").props.style);
}

it("SHOULD draw the web block with radius 18, padding 18x20 AND the gap", () => {
  render(
    <SurfaceBlock gap={14} testID="block">
      <Text>x</Text>
    </SurfaceBlock>,
  );

  expect(style()).toEqual(
    expect.objectContaining({
      borderRadius: 18,
      gap: 14,
      paddingHorizontal: 20,
      paddingVertical: 18,
    }),
  );
});

it("SHOULD draw the phone blocks with padding 14x16 AND 14x12", () => {
  const { rerender } = render(
    <SurfaceBlock testID="block" variant="phone">
      <Text>x</Text>
    </SurfaceBlock>,
  );

  expect(style()).toEqual(
    expect.objectContaining({ paddingHorizontal: 16, paddingVertical: 14 }),
  );

  rerender(
    <SurfaceBlock testID="block" variant="phoneTight">
      <Text>x</Text>
    </SurfaceBlock>,
  );

  expect(style()).toEqual(expect.objectContaining({ paddingHorizontal: 12 }));
});

it("SHOULD set the native id WHEN it has an accessibility label", () => {
  render(
    <SurfaceBlock accessibilityLabel="Calendar" testID="block">
      <Text>x</Text>
    </SurfaceBlock>,
  );

  expect(screen.getByTestId("block").props.nativeID).toBe("block");
});

it.each([
  ["bar", { borderRadius: 18, paddingHorizontal: 16, paddingVertical: 12 }],
  [
    "barPhone",
    { borderRadius: 16, paddingHorizontal: 10, paddingVertical: 10 },
  ],
  [
    "summaryPhone",
    { borderRadius: 16, paddingHorizontal: 14, paddingVertical: 14 },
  ],
  [
    "card",
    {
      borderRadius: 18,
      borderStyle: "solid",
      borderWidth: 1,
      paddingHorizontal: 18,
      paddingVertical: 16,
    },
  ],
  [
    "cardPhone",
    { borderRadius: 16, paddingHorizontal: 14, paddingVertical: 14 },
  ],
  [
    "dashed",
    {
      borderRadius: 14,
      borderStyle: "dashed",
      borderWidth: 1,
      paddingHorizontal: 16,
      paddingVertical: 12,
    },
  ],
  [
    "dashedPhone",
    {
      borderRadius: 14,
      borderStyle: "dashed",
      paddingHorizontal: 14,
      paddingVertical: 12,
    },
  ],
] as const)(
  "SHOULD draw the summary variant %s exactly (spec 183)",
  (variant, expected) => {
    render(
      <SurfaceBlock testID="block" variant={variant}>
        <Text>x</Text>
      </SurfaceBlock>,
    );

    expect(style()).toEqual(expect.objectContaining(expected));
  },
);

it("SHOULD draw the aside with the grey fill, radius 16 AND padding 20 (spec 187)", () => {
  render(
    <SurfaceBlock gap={16} testID="block" variant="aside">
      <Text>x</Text>
    </SurfaceBlock>,
  );

  expect(style()).toEqual(
    expect.objectContaining({
      backgroundColor: "#F8F9FB",
      borderRadius: 16,
      gap: 16,
      paddingHorizontal: 20,
      paddingVertical: 20,
    }),
  );
});

it("SHOULD draw the dialog aside square with the grey fill, padding 22 AND a left line (fix 16)", () => {
  render(
    <SurfaceBlock gap={14} testID="block" variant="dialogAside">
      <Text>x</Text>
    </SurfaceBlock>,
  );

  expect(style()).toEqual(
    expect.objectContaining({
      backgroundColor: "#F8F9FB",
      borderLeftWidth: 1,
      borderRadius: 0,
      gap: 14,
      paddingHorizontal: 22,
      paddingVertical: 22,
    }),
  );
});

it("SHOULD draw the left dialog aside with a right line AND stretch WHEN fill (spec 190)", () => {
  render(
    <SurfaceBlock fill gap={16} testID="block" variant="dialogAsideStart">
      <Text>x</Text>
    </SurfaceBlock>,
  );

  expect(style()).toEqual(
    expect.objectContaining({
      backgroundColor: "#F8F9FB",
      borderRadius: 0,
      borderRightWidth: 1,
      flex: 1,
      paddingHorizontal: 28,
      paddingVertical: 24,
    }),
  );
});

it("SHOULD draw the list card with a 1 px line, radius 18, no padding AND clipped rows (spec 187)", () => {
  render(
    <SurfaceBlock testID="block" variant="list">
      <Text>x</Text>
    </SurfaceBlock>,
  );

  expect(style()).toEqual(
    expect.objectContaining({
      borderRadius: 18,
      borderWidth: 1,
      overflow: "hidden",
      paddingHorizontal: 0,
      paddingVertical: 0,
    }),
  );
});

it("SHOULD draw the phone list card with radius 16 (spec 187)", () => {
  render(
    <SurfaceBlock testID="block" variant="listPhone">
      <Text>x</Text>
    </SurfaceBlock>,
  );

  expect(style()).toEqual(
    expect.objectContaining({
      borderRadius: 16,
      borderWidth: 1,
      overflow: "hidden",
      paddingHorizontal: 0,
    }),
  );
});
