import { render, screen } from "@tests";

import useReviewsSummary from "@screens/Investment/hooks/useReviewsSummary";
import { makeAsset } from "@screens/Investment/mocks/fixtures";
import reviewsTestIds from "@screens/Investment/Reviews/testIds";

import AssetRowItem from "./AssetRowItem";

jest.mock("@screens/Investment/hooks/useReviewsSummary");

const asset = makeAsset();
const row = { asset, ownerLabel: "personal" } as never;

describe("AssetRowItem review chip (spec 141)", () => {
  it("SHOULD show the chip on an asset with a review due today or overdue", () => {
    jest
      .mocked(useReviewsSummary)
      .mockReturnValue({ dueIds: new Set([asset.id]), summary: undefined });

    render(<AssetRowItem onPress={jest.fn()} row={row} showOwner={false} />);

    expect(screen.getByTestId(reviewsTestIds.chip(asset.id))).toBeOnTheScreen();
  });

  it("SHOULD not show the chip on any other asset", () => {
    jest
      .mocked(useReviewsSummary)
      .mockReturnValue({ dueIds: new Set(["other"]), summary: undefined });

    render(<AssetRowItem onPress={jest.fn()} row={row} showOwner={false} />);

    expect(screen.queryByTestId(reviewsTestIds.chip(asset.id))).toBeNull();
  });
});
