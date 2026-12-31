import { Stack } from "expo-router";

// Today (the landing, spec 174), the list, the Week (spec 178), Overdue (spec 179), Templates (spec 184), the Split (spec 176) and the routine detail are screens of one tab. `today` is a static route:
// never add a `[param]` sibling here, a modal path would be read as its value.
function RoutineLayout() {
  return (
    <Stack screenOptions={{ animation: "none", headerShown: false }}>
      <Stack.Screen name={"today"} />
      <Stack.Screen name={"week"} />
      <Stack.Screen name={"overdue"} />
      <Stack.Screen name={"index"} />
      <Stack.Screen name={"balance"} />
      <Stack.Screen name={"templates"} />
      <Stack.Screen name={"detail/[id]"} />
    </Stack>
  );
}

export default RoutineLayout;
