import { render, screen } from "@tests";

import TemplateLines from "./index";

it("SHOULD render a line per task with its name AND summary", () => {
  render(
    <TemplateLines
      lines={[
        { name: "Feed", summary: "Every day" },
        { name: "Walk", summary: "Morning" },
      ]}
      testID="lines"
      twoColumns
    />,
  );

  expect(screen.getByText(/Feed/)).toBeTruthy();
  expect(screen.getByText(/· Morning/)).toBeTruthy();
});

it("SHOULD render a single column AND skip the summary separator WHEN there is no summary", () => {
  render(<TemplateLines lines={[{ name: "Feed", summary: "" }]} />);

  expect(screen.getByText("Feed")).toBeTruthy();
  expect(screen.queryByText(/·/)).toBeNull();
});
