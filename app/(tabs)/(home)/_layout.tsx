import { FontAwesome } from "@expo/vector-icons";
import { Stack, useRouter } from "expo-router";
import { Button, Pressable, View } from "react-native";


export default function HomeLayout() {
  const router = useRouter();
  return (
    <Stack
      screenOptions={{
        headerRight: () => (
          <Pressable style={{ marginRight: 10 }} onPress={() => router.push("/send_data")}>
            <FontAwesome size={24} name="send" />
          </Pressable>
        ),
      }}
    >
      <Stack.Screen
        name="index"
        options={{ 
            title: "Ajouter un point d'intérêt",
            animation: "none" 
        }}
      />
    </Stack>
  );
}