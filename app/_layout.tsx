import { Tabs } from "expo-router";
import { FontAwesome } from "@expo/vector-icons";
import { GestureHandlerRootView } from "react-native-gesture-handler";

export default function TabLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Tabs>
        <Tabs.Screen
          name="index"
          options={{
            title: "Ajouter un point d'intérêt",
            tabBarIcon: ({ color }) => (
              <FontAwesome size={24} name="map" color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="interests"
          options={{
            title: "Points d'intérêt",
            tabBarIcon: ({ color }) => (
              <FontAwesome size={24} name="list" color={color} />
            ),
          }}
        />
      </Tabs>
    </GestureHandlerRootView>
  );
}
