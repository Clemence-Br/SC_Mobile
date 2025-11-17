import { Stack } from "expo-router";

export default function Layout() {
  return (
    <Stack>
      <Stack.Screen
        name="(tabs)"
        options={{ animation: "none", headerShown: false }}
      />
      <Stack.Screen
        name="send_data"
        options={{ animation: "none", title: "Envoyer les données" }}
      />
    </Stack>
  );
}
