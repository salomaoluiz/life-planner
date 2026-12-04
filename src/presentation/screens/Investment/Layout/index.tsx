import { Stack } from "expo-router";

// The list and the asset detail are two screens of one tab (spec 102).
function InvestmentLayout() {
  return (
    <Stack screenOptions={{ animation: "none", headerShown: false }}>
      <Stack.Screen name={"overview"} />
      <Stack.Screen name={"index"} />
      <Stack.Screen name={"asset/[id]"} />
      <Stack.Screen name={"asset/[id]/matrix-history"} />
      <Stack.Screen name={"matrix"} />
      <Stack.Screen name={"suggestions"} />
      <Stack.Screen name={"history"} />
      <Stack.Screen name={"settings"} />
      <Stack.Screen name={"data-sources"} />
    </Stack>
  );
}

export default InvestmentLayout;
