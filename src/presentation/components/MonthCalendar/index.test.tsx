import { StyleSheet, Text } from "react-native";

import { fireEvent, render, screen } from "@tests";

import MonthCalendar, { monthSlots } from "./index";

const WEEKDAYS = ["M", "T", "W", "T", "F", "S", "S"];

function setup(
  props: Partial<React.ComponentProps<typeof MonthCalendar>> = {},
) {
  const onNext = jest.fn();
  const onPrev = jest.fn();
  const renderDay = jest.fn((date: string) => <Text>{date}</Text>);

  render(
    <MonthCalendar
      month="2026-12"
      nextLabel="Next month"
      onNext={onNext}
      onPrev={onPrev}
      prevLabel="Previous month"
      renderDay={renderDay}
      testID="cal"
      title="December 2026"
      weekdayLabels={WEEKDAYS}
      {...props}
    />,
  );

  return { onNext, onPrev, renderDay };
}

describe("monthSlots", () => {
  it("SHOULD start December 2026 (a Tuesday) with one blank AND list its 31 days", () => {
    const slots = monthSlots("2026-12");

    expect(slots[0]).toBeNull();
    expect(slots[1]).toBe("2026-12-01");
    expect(slots.filter(Boolean)).toHaveLength(31);
    expect(slots.length % 7).toBe(0);
  });

  it("SHOULD start on the first slot WHEN the month begins on a Monday", () => {
    expect(monthSlots("2026-06")[0]).toBe("2026-06-01");
    expect(monthSlots("2026-02").filter(Boolean)).toHaveLength(28);
  });
});

describe("MonthCalendar", () => {
  it("SHOULD draw the title, the Monday-first weekdays AND one slot per day", () => {
    const { renderDay } = setup();

    expect(screen.getByText("December 2026")).toBeTruthy();
    expect(screen.getAllByText("T")).toHaveLength(2);
    expect(renderDay).toHaveBeenCalledTimes(31);
    expect(screen.getByText("2026-12-31")).toBeTruthy();
  });

  it("SHOULD call the handlers of the arrows", () => {
    const { onNext, onPrev } = setup();

    fireEvent.press(screen.getByTestId("cal-prev"));
    fireEvent.press(screen.getByTestId("cal-next"));

    expect(onPrev).toHaveBeenCalledTimes(1);
    expect(onNext).toHaveBeenCalledTimes(1);
  });

  it("SHOULD not fire a disabled arrow AND draw it at 40%", () => {
    const { onNext } = setup({ nextDisabled: true });

    fireEvent.press(screen.getByTestId("cal-next"));

    expect(onNext).not.toHaveBeenCalled();
    expect(
      StyleSheet.flatten(screen.getByTestId("cal-next").props.style),
    ).toEqual(
      expect.objectContaining({
        borderRadius: 12,
        height: 44,
        opacity: 0.4,
        width: 44,
      }),
    );
  });

  it("SHOULD expose the arrow labels AND the title id", () => {
    setup();

    expect(screen.getByLabelText("Previous month")).toBeTruthy();
    expect(screen.getByTestId("cal-title")).toBeTruthy();
  });

  it("SHOULD use the 5 px gap on the phone AND 8 px otherwise", () => {
    const { unmount } = render(
      <MonthCalendar
        compact
        month="2026-12"
        nextLabel="n"
        onNext={jest.fn()}
        onPrev={jest.fn()}
        prevLabel="p"
        renderDay={() => null}
        testID="phone"
        title="t"
        weekdayLabels={WEEKDAYS}
      />,
    );

    expect(StyleSheet.flatten(screen.getByTestId("phone").props.style)).toEqual(
      expect.objectContaining({ gap: 5 }),
    );
    unmount();
    setup();

    expect(StyleSheet.flatten(screen.getByTestId("cal").props.style)).toEqual(
      expect.objectContaining({ gap: 8 }),
    );
  });

  it("SHOULD take the ids of the arrows AND the title from the props WHEN given", () => {
    setup({ nextTestID: "n.id", prevTestID: "p.id", titleTestID: "t.id" });

    expect(screen.getByTestId("p.id")).toBeTruthy();
    expect(screen.getByTestId("n.id")).toBeTruthy();
    expect(screen.getByTestId("t.id")).toBeTruthy();
  });
});
