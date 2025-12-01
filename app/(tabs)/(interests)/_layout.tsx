import { FontAwesome6 } from "@expo/vector-icons";
import { Stack, useRouter } from "expo-router";
import { Pressable } from "react-native";

export default function Layout() {
  const router = useRouter();
  return (
    <Stack
      screenOptions={{
        headerRight: () => (
          <Pressable style={{ marginRight: 10 }} onPress={() => router.push("/exchange_data")}>
            <FontAwesome6 size={24} name="file-arrow-down" />
          </Pressable>
        ),
      }}
    >
      <Stack.Screen
        name="interests"
        options={{ animation: "none", title: "Points d'intérêts", }}
      />
      <Stack.Screen
        name="interests_map"
        options={{ animation: "none", title: "Carte des points d'intérêts", }}
      />
    </Stack>
  );
}