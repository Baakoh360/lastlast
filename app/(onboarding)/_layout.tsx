import { Stack } from "expo-router";
import { useTheme } from "@/store/theme-store";

export default function OnboardingLayout() {
  const { colors } = useTheme();

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: {
          backgroundColor: colors.background,
        },
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Screen name="features" />
      <Stack.Screen name="mood-tracking" />
      <Stack.Screen name="get-started" />
    </Stack>
  );
}
