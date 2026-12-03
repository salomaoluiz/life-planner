import { screen } from "@testing-library/react-native";
import { StyleSheet } from "react-native";

import { render } from "@tests";

import DotTimeline from "./index";

describe("DotTimeline", () => {
  it("SHOULD draw a dot per item at its place AND a label per slice", () => {
    render(
      <DotTimeline
        accessibilityLabel="Agenda"
        dots={[
          { id: "a", left: 10, testID: "dot-a", tone: "expense" },
          { id: "b", left: 50, testID: "dot-b", tone: "accent" },
        ]}
        labels={["dez", "jan"]}
        testID="timeline"
      />,
    );

    expect(screen.getByTestId("timeline")).toBeOnTheScreen();
    expect(screen.getByLabelText("Agenda")).toBeOnTheScreen();
    expect(
      StyleSheet.flatten(screen.getByTestId("dot-a").props.style).left,
    ).toBe("10%");
    expect(
      StyleSheet.flatten(screen.getByTestId("dot-b").props.style).left,
    ).toBe("50%");
    expect(screen.getByText("dez")).toBeOnTheScreen();
    expect(screen.getByText("jan")).toBeOnTheScreen();
  });

  it("SHOULD tell the tones apart", () => {
    render(
      <DotTimeline
        accessibilityLabel="Agenda"
        dots={[
          { id: "a", left: 10, testID: "dot-a", tone: "expense" },
          { id: "b", left: 50, testID: "dot-b", tone: "accent" },
        ]}
        labels={[]}
      />,
    );

    expect(
      StyleSheet.flatten(screen.getByTestId("dot-a").props.style)
        .backgroundColor,
    ).not.toBe(
      StyleSheet.flatten(screen.getByTestId("dot-b").props.style)
        .backgroundColor,
    );
  });
});
