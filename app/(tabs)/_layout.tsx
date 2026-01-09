import { Tabs } from "expo-router";
import { FontAwesome } from "@expo/vector-icons";
import { GestureHandlerRootView } from "react-native-gesture-handler";

export default function TabLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Tabs
        screenOptions={{
          headerShown: false,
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
              <FontAwesome size={24} name="envelope" color={color} />
            ),
          }}
        />
      </Tabs>
    </GestureHandlerRootView>
  );
}
