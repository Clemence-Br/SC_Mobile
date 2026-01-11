import { Tabs } from "expo-router";
import { FontAwesome } from "@expo/vector-icons";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors } from "../../theme";

export default function TabLayout() {
  const insets = useSafeAreaInsets();
  
  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: colors.background }}>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: colors.primary,
          tabBarInactiveTintColor: colors.textMuted,
          tabBarStyle: {
            backgroundColor: colors.surface,
            borderTopColor: colors.border,
            borderTopWidth: 1,
            paddingTop: 8,
            paddingBottom: Math.max(insets.bottom, 8),
            height: 60 + Math.max(insets.bottom, 8),
          },
          tabBarLabelStyle: {
            fontSize: 12,
            fontWeight: '500',
          },
        }}
      >
        <Tabs.Screen
          name="(home)"
          options={{
            title: "Carte",
            tabBarIcon: ({ color }) => (
              <FontAwesome size={24} name="map" color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="(interests)"
          options={{
            title: "Points d'intérêts",
            tabBarIcon: ({ color }) => (
              <FontAwesome size={24} name="list" color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="(schedule)"
          options={{
            title: "Planning",
            tabBarIcon: ({ color }) => (
              <FontAwesome size={24} name="calendar" color={color} />
            ),
          }}
        />
      </Tabs>
    </GestureHandlerRootView>
  );
}
