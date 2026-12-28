import { Stack } from "expo-router";

// The list and the routine detail are two screens of one tab (spec 173).
function RoutineLayout() {
  return (
    <Stack screenOptions={{ animation: "none", headerShown: false }}>
      <Stack.Screen name={"index"} />
      <Stack.Screen name={"detail/[id]"} />
    </Stack>
  );
}

export default RoutineLayout;
