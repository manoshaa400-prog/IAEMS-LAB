import { Stack } from "expo-router";

export default function RootLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: "#1B335B" },
        headerTintColor: "#fff",
        headerTitleStyle: { fontWeight: "700" },
      }}
    >
      <Stack.Screen name="index" options={{ title: "IAEMS LAB" }} />
      <Stack.Screen name="lab/[id]" options={{ title: "Lab Details" }} />
      <Stack.Screen name="form" options={{ title: "Add / Edit Lab" }} />
    </Stack>
  );
}