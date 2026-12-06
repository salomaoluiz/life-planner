import { Stack } from "expo-router";

// The list and the trip detail are two screens of one tab (spec 143).
function TravelLayout() {
  return (
    <Stack screenOptions={{ animation: "none", headerShown: false }}>
      <Stack.Screen name={"index"} />
      <Stack.Screen name={"trip/[id]"} />
      <Stack.Screen name={"trip/[id]/report"} />
      <Stack.Screen name={"compare"} />
    </Stack>
  );
}

export default TravelLayout;
