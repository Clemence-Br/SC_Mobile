import { FontAwesome6 } from "@expo/vector-icons";
import { Stack, useRouter } from "expo-router";
import { Pressable } from "react-native";
import { colors } from "../../../theme";

export default function HomeLayout() {
  const router = useRouter();
  return (
    <Stack
      screenOptions={{
        headerStyle: {
          backgroundColor: colors.primary,
        },
        headerTintColor: colors.textLight,
        headerTitleStyle: {
          fontWeight: 'bold',
        },
        headerRight: () => (
          <Pressable 
            style={{ 
              marginRight: 10,
              padding: 8,
              borderRadius: 8,
              backgroundColor: 'rgba(255,255,255,0.2)',
            }} 
            onPress={() => router.push("/exchange_data")}
          >
            <FontAwesome6 size={20} name="file-arrow-down" color={colors.textLight} />
          </Pressable>
        ),
      }}
    >
      <Stack.Screen
        name="index"
        options={{ 
          title: "Carte",
          animation: "none" 
        }}
      />
    </Stack>
  );
}