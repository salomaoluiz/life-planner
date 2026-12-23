import { Redirect, Tabs } from "expo-router";

import { useUser } from "@application/providers/user";
import { useBreakpoint } from "@presentation/theme";
import AppTabBar from "@screens/Navigation/containers/AppTabBar";

export default function TabNavigator() {
  const { logged } = useUser();
  const breakpoint = useBreakpoint();

  if (!logged) {
    return <Redirect href="/login" />;
  }

  return (
    <Tabs
      backBehavior={"initialRoute"}
      screenOptions={{
        headerShown: false,
        tabBarPosition: breakpoint === "expanded" ? "left" : "bottom",
      }}
      tabBar={(props) => <AppTabBar {...props} />}
    >
      <Tabs.Screen name={"index/index"} />
      <Tabs.Screen name={"financial"} />
      <Tabs.Screen name={"investments"} />
      <Tabs.Screen name={"stock"} />
      <Tabs.Screen name={"travel"} />
      <Tabs.Screen name={"routines"} />
      <Tabs.Screen name={"family/index"} />
      <Tabs.Screen name={"settings"} options={{ href: null }} />
      <Tabs.Screen name={"notifications"} options={{ href: null }} />
      <Tabs.Screen name={"notification-settings"} options={{ href: null }} />
      <Tabs.Screen name={"integrations"} options={{ href: null }} />
    </Tabs>
  );
}
