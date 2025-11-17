import { Tabs } from "expo-router";
import { FontAwesome } from "@expo/vector-icons";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { Alert, Button, View } from "react-native";
import { useRouter } from "expo-router";

export default function TabLayout() {
  const router = useRouter();
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Tabs
        screenOptions={{
          headerRight: () => (
            <View style={{ marginRight: 10 }}>
              <Button
                title="Envoyer"
                onPress={() => router.push("/send_data")}
              />
            </View>
          ),
        }}
      >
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
          name="test_map"
          options={{
            title: "Test Map",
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
