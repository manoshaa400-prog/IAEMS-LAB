import { Stack } from "expo-router";

export default function RootLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: "#142544" },
        headerTintColor: "#fff",
        headerTitleStyle: { fontWeight: "700" },
      }}
    >
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="lab/[id]" options={{ title: "Lab Details" }} />
      <Stack.Screen name="form" options={{ title: "Add / Edit Lab" }} />
    </Stack>
  );
}