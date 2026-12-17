import { fireEvent, render, screen } from "@tests";

import {
  TripEstimateMode,
  TripStatus,
  TripTravelerKind,
} from "@domain/entities/travel/TripEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";

import { modelFixture } from "../../mocks/fixtures";
import IdeaCard from "./IdeaCard";

function idea(overrides: Parameters<typeof modelFixture>[0] = {}) {
  return modelFixture({
    currency: "JPY",
    destinations: [
      { countryCode: "JP", name: "Tokyo" },
      { countryCode: "JP", name: "Kyoto" },
    ],
    endDate: undefined,
    estimate: {
      amount: 900000,
      mode: TripEstimateMode.PER_PERSON,
      perDay: 270000,
      perPerson: 900000,
      total: 2700000,
    },
    id: "idea-1",
    idea: {
      durationDays: 10,
      placeCount: 12,
      whenMonth: 4,
      whenYear: 2028,
    },
    name: "Japan in spring",
    startDate: undefined,
    status: TripStatus.IDEA,
    ...overrides,
  });
}

it("SHOULD show the idea card with its badges, when, estimate AND the derived line on the web", () => {
  const model = idea();
  const onPlanPress = jest.fn();
  const onPress = jest.fn();

  render(
    <IdeaCard
      compact={false}
      model={model}
      onPlanPress={onPlanPress}
      onPress={onPress}
      showOwnerChip
    />,
  );

  expect(screen.getByText("Japan in spring")).toBeOnTheScreen();
  expect(screen.getByText("travel.status.IDEA")).toBeOnTheScreen();
  expect(screen.getByText("travel.badge.family")).toBeOnTheScreen();
  expect(screen.getByText(/Tokyo → Kyoto, Japan/)).toBeOnTheScreen();
  expect(screen.getByText(/Apr\/2028/)).toBeOnTheScreen();
  expect(screen.getByText(/travel\.idea\.days_other/)).toBeOnTheScreen();
  expect(screen.getByText(/travel\.list\.travelers_other/)).toBeOnTheScreen();
  expect(screen.getByText(/JPY/)).toBeOnTheScreen();
  expect(screen.getByText("R$ 27,000")).toBeOnTheScreen();
  expect(
    screen.getByText(/travel\.idea\.estimate\.perPersonLine/),
  ).toBeOnTheScreen();
  expect(
    screen.getByText(/travel\.idea\.estimate\.perDayLine/),
  ).toBeOnTheScreen();
  expect(screen.getByText(/travel\.idea\.placesSaved_other/)).toBeOnTheScreen();

  fireEvent.press(screen.getByTestId("travel.list.planIdea-idea-1"));
  fireEvent.press(screen.getByTestId("travel.list.trip-idea-1"));

  expect(onPlanPress).toHaveBeenCalledWith("idea-1");
  expect(onPress).toHaveBeenCalledWith("idea-1");
});

it("SHOULD show a compact idea card without the plan button AND say no estimate", () => {
  const onPress = jest.fn();

  render(
    <IdeaCard
      compact
      model={idea({
        estimate: null,
        idea: {
          durationDays: null,
          placeCount: 0,
          whenMonth: null,
          whenYear: 2025,
        },
      })}
      onPlanPress={jest.fn()}
      onPress={onPress}
      showOwnerChip={false}
    />,
  );

  expect(screen.getByText("travel.idea.estimate.none")).toBeOnTheScreen();
  expect(screen.queryByTestId("travel.list.planIdea-idea-1")).toBeNull();
  expect(screen.queryByText("travel.badge.family")).toBeNull();
  expect(screen.getByText(/travel\.idea\.when\.passed/)).toBeOnTheScreen();
  expect(screen.queryByText(/JL/)).toBeNull();

  fireEvent.press(screen.getByTestId("travel.list.trip-idea-1"));
  expect(onPress).toHaveBeenCalledWith("idea-1");
});

it("SHOULD show a TOTAL estimate as estimated AND no forecast without a when", () => {
  render(
    <IdeaCard
      compact={false}
      model={idea({
        estimate: {
          amount: 1200000,
          mode: TripEstimateMode.TOTAL,
          perDay: 200000,
          perPerson: 600000,
          total: 1200000,
        },
        idea: {
          durationDays: 6,
          placeCount: 0,
          whenMonth: null,
          whenYear: null,
        },
        owner: { id: "u-1", type: OwnerType.USER },
        travelers: [
          {
            formerMember: false,
            id: "t1",
            kind: TripTravelerKind.MEMBER,
            name: "Ana",
          },
        ],
      })}
      onPlanPress={jest.fn()}
      onPress={jest.fn()}
      showOwnerChip
    />,
  );

  expect(screen.getByText("R$ 12,000")).toBeOnTheScreen();
  expect(
    screen.getByText(/travel\.idea\.estimate\.estimated/),
  ).toBeOnTheScreen();
  expect(screen.getByText(/travel\.idea\.when\.noForecast/)).toBeOnTheScreen();
  expect(screen.queryByText(/placesSaved/)).toBeNull();

  screen.unmount();

  render(
    <IdeaCard
      compact={false}
      model={idea({
        estimate: null,
        idea: {
          durationDays: null,
          placeCount: 0,
          whenMonth: null,
          whenYear: null,
        },
      })}
      onPlanPress={jest.fn()}
      onPress={jest.fn()}
      showOwnerChip={false}
    />,
  );

  expect(screen.getByText("travel.idea.estimate.none")).toBeOnTheScreen();
  expect(screen.queryByText(/perPersonLine/)).toBeNull();
  expect(screen.queryByText(/perDayLine/)).toBeNull();
  expect(screen.queryByText(/placesSaved/)).toBeNull();
});

it("SHOULD omit the per-day line without a per-day value AND show it on the compact card", () => {
  render(
    <IdeaCard
      compact
      model={idea({
        estimate: {
          amount: 1200000,
          mode: TripEstimateMode.TOTAL,
          perDay: undefined,
          perPerson: 600000,
          total: 1200000,
        },
        idea: {
          durationDays: 6,
          placeCount: 2,
          whenMonth: null,
          whenYear: null,
        },
      })}
      onPlanPress={jest.fn()}
      onPress={jest.fn()}
      showOwnerChip
    />,
  );

  expect(
    screen.getByText(/travel\.idea\.estimate\.estimated/),
  ).toBeOnTheScreen();
  expect(screen.getByText(/travel\.idea\.placesSaved_other/)).toBeOnTheScreen();
  expect(screen.queryByText(/perDayLine/)).toBeNull();
});
