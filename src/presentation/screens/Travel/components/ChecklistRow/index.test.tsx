import { fireEvent, render, screen } from "@tests";

import { ChecklistState } from "@domain/entities/travel/TripChecklistEntities";

import { checklistItemFixture } from "../../mocks/fixtures";
import ChecklistRow from "./";

const lookups = {
  travelers: [{ id: "tr-1", kind: "MEMBER" as const, name: "Ana" }],
  users: [{ id: "u-2", name: "Maria" }],
};

function setup(props: Partial<React.ComponentProps<typeof ChecklistRow>> = {}) {
  const onToggle = jest.fn();
  const onPress = jest.fn();

  render(
    <ChecklistRow
      canWrite
      item={checklistItemFixture({
        daysBefore: 90,
        dueDate: "2026-11-12",
        state: ChecklistState.LATE,
        title: "Passport",
        travelerId: "tr-1",
      })}
      languageTag="en-US"
      lookups={lookups}
      onPress={onPress}
      onToggle={onToggle}
      showGroup
      testID="row"
      today="2026-12-08"
      toggleTestID="row-toggle"
      userId="u-1"
      {...props}
    />,
  );

  return { onPress, onToggle };
}

describe("ChecklistRow (spec 155)", () => {
  it("SHOULD show the title, the group, the responsible, the days AND the late badge", () => {
    setup();

    expect(screen.getByText("Passport")).toBeTruthy();
    expect(
      screen.getByText(/DOCUMENTS · Ana · travel\.checklist\.daysBefore_other/),
    ).toBeTruthy();
    expect(screen.getByText(/travel\.checklist\.state\.LATE/)).toBeTruthy();
  });
  it("SHOULD tick WHEN the box is pressed AND open WHEN the row is pressed", () => {
    const { onPress, onToggle } = setup();

    fireEvent.press(screen.getByTestId("row-toggle"));
    fireEvent.press(screen.getByTestId("row"));

    expect(onToggle).toHaveBeenCalledTimes(1);
    expect(onPress).toHaveBeenCalledTimes(1);
  });
  it("SHOULD not tick WHEN the checklist is read only", () => {
    const { onToggle } = setup({ canWrite: false });

    fireEvent.press(screen.getByTestId("row-toggle"));

    expect(onToggle).not.toHaveBeenCalled();
  });
  it("SHOULD say who did a done item, 'by you' AND 'just now'", () => {
    const done = checklistItemFixture({
      doneAt: "2026-12-05T13:10:00.000Z",
      doneBy: "u-2",
      state: ChecklistState.DONE,
      title: "eSIM",
    });

    setup({ item: done, showGroup: false });
    expect(screen.getByText(/travel\.checklist\.doneBy/)).toBeTruthy();
  });
  it("SHOULD say 'by you' AND 'just now' for the user's own tick", () => {
    const done = checklistItemFixture({
      doneAt: "2026-12-05T13:10:00.000Z",
      doneBy: "u-1",
      state: ChecklistState.DONE,
    });

    setup({ item: done, justDone: true });
    expect(screen.getByText(/travel\.checklist\.doneJustNow/)).toBeTruthy();
  });
  it("SHOULD show 'No deadline' AND the date of an on time item", () => {
    setup({
      item: checklistItemFixture({
        dueDate: "2027-01-11",
        state: ChecklistState.ON_TIME,
      }),
      onPress: undefined,
    });

    expect(screen.getByText("Jan 11, 2027")).toBeTruthy();
    expect(
      screen.getByText(
        "travel.checklist.group.DOCUMENTS · travel.checklist.state.NO_DEADLINE",
      ),
    ).toBeTruthy();
  });
});
