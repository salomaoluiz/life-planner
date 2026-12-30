import { render, screen } from "@tests";

import RoutinePreview from "./index";

it("SHOULD list a row per notice with its time, title AND kind", () => {
  render(
    <RoutinePreview
      isLoading={false}
      rows={[
        { kind: "REMINDER_GROUP", time: "19:00", title: "3 tarefas agora" },
        { kind: "LATE", time: "21:00", title: "Tirar o lixo está atrasada" },
      ]}
    />,
  );

  expect(screen.getByText("19:00")).toBeOnTheScreen();
  expect(screen.getByText("3 tarefas agora")).toBeOnTheScreen();
  expect(
    screen.getByText("notifications.settings.previewKind.REMINDER_GROUP"),
  ).toBeOnTheScreen();
  expect(
    screen.getByText("notifications.settings.previewKind.LATE"),
  ).toBeOnTheScreen();
  expect(
    screen.queryByTestId("notifications.settings.preview-empty"),
  ).toBeNull();
});

it("SHOULD show the empty text WHEN no row is left", () => {
  render(<RoutinePreview isLoading={false} rows={[]} />);

  expect(
    screen.getByTestId("notifications.settings.preview-empty"),
  ).toBeOnTheScreen();
});

it("SHOULD show no empty text WHILE loading", () => {
  render(<RoutinePreview isLoading rows={[]} />);

  expect(
    screen.queryByTestId("notifications.settings.preview-empty"),
  ).toBeNull();
});
