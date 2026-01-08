import { Stack } from "expo-router";

export default function Layout() {
  return (
    <Stack>
      <Stack.Screen
        name="(tabs)"
        options={{ animation: "none", headerShown: false }}
      />
      <Stack.Screen
        name="exchange_data"
        options={{ animation: "none", title: "Impoter/Exporter des données" }}
      />
      <Stack.Screen
        name="send_data"
        options={{ animation: "none", title: "Envoyer les données" }}
      />
      <Stack.Screen
        name="receive_data"
        options={{ animation: "none", title: "Récupérer des données" }}
      />
      <Stack.Screen
        name="receive_team_schedule"
        options={{ animation: "none", title: "Récupérer le planning d'une équipe" }}
      />
    </Stack>
  );
}
