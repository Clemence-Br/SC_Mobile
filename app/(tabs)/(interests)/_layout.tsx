import { Stack } from "expo-router";

export default function Layout() {
  return (
    <Stack>
      <Stack.Screen
        name="interests"
        options={{ animation: "none", headerShown: false }}
      />
      <Stack.Screen
        name="interests_map"
        options={{ animation: "none", headerShown: false }}
      />
    </Stack>
  );
}