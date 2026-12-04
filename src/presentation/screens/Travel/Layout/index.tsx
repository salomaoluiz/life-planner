import { Stack } from "expo-router";

// The list and the trip detail are two screens of one tab (spec 143).
function TravelLayout() {
  return (
    <Stack screenOptions={{ animation: "none", headerShown: false }}>
      <Stack.Screen name={"index"} />
      <Stack.Screen name={"trip/[id]"} />
    </Stack>
  );
}

export default TravelLayout;
