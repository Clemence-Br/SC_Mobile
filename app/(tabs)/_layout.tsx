import { Tabs } from "expo-router";
import { FontAwesome } from "@expo/vector-icons";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { Button, View } from "react-native";
import { useRouter } from "expo-router";

export default function TabLayout() {
  const router = useRouter();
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
            title: "Ajouter un point d'intérêt",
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
      </Tabs>
    </GestureHandlerRootView>
  );
}
