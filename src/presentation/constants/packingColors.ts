// Spec 156 FR 6, 7: each suggested packing category has a fixed color and icon (names of the icon catalog, spec 058);
// any other category is grey with a generic bag icon. This file is on the ignore list of the color-literal lint rule.
export const PACKING_CATEGORY_META: Record<
  string,
  { color: string; icon: string }
> = {
  ACCESSORIES: { color: "#D6409F", icon: "sunglasses" },
  BEACH: { color: "#17A2B8", icon: "beach" },
  CLOTHES: { color: "#5B8DEF", icon: "tshirt-crew" },
  COLD: { color: "#6C8EAD", icon: "snowflake" },
  ELECTRONICS_DOCS: { color: "#F5A524", icon: "cellphone-charging" },
  KIDS: { color: "#F76B15", icon: "baby-face-outline" },
  MEDICINES: { color: "#E5484D", icon: "pill" },
  OTHER: { color: "#7A7F87", icon: "bag-suitcase" },
  SHOES: { color: "#8E6BBF", icon: "shoe-sneaker" },
  TOILETRIES: { color: "#2BB6A3", icon: "toothbrush" },
};

export const PACKING_GENERIC_META = { color: "#9AA0A6", icon: "bag-suitcase" };

export function packingCategoryMeta(preset?: string) {
  return (
    (preset ? PACKING_CATEGORY_META[preset] : undefined) ?? PACKING_GENERIC_META
  );
}
