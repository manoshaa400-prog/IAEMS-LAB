import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { api } from "../../lib/api";
import { Lab } from "../../models/lab";

export default function LabDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [lab, setLab] = useState<Lab | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get(id)
      .then(setLab)
      .catch((e: Error) => setError(e.message));
  }, [id]);

  function handleDelete() {
    if (!lab) return;

    const doDelete = async () => {
      try {
        await api.remove(id);
        router.back();
      } catch (e) {
        setError((e as Error).message);
      }
    };

    if (Platform.OS === "web") {
      if (window.confirm(`Delete "${lab.name}"?`)) doDelete();
    } else {
      Alert.alert("Delete Lab", `Are you sure you want to delete "${lab.name}"?`, [
        { text: "Cancel", style: "cancel" },
        { text: "Delete", style: "destructive", onPress: doDelete },
      ]);
    }
  }

  if (error) return <Text style={styles.error}>{error}</Text>;
  if (!lab) return <ActivityIndicator size="large" color="#1B335B" style={{ marginTop: 40 }} />;

  return (
    <ScrollView contentContainerStyle={styles.screen}>
      <View style={styles.header}>
        <Text style={styles.title}>{lab.name}</Text>
        <Text style={styles.badge}>{lab.status}</Text>
      </View>

      <View style={styles.infoBox}>
        <Text style={styles.infoLabel}>Location</Text>
        <Text style={styles.infoValue}>
          {lab.building} · {lab.floor} · Room {lab.roomNumber}
        </Text>
        <Text style={styles.infoLabel}>Capacity</Text>
        <Text style={styles.infoValue}>{lab.capacity} Workstations</Text>
      </View>

      <Text style={styles.sectionTitle}>Description</Text>
      <Text style={styles.body}>{lab.description}</Text>

      <View style={styles.row}>
        <Pressable
          style={[styles.button, { backgroundColor: "#E8892B" }]}
          onPress={() => router.push({ pathname: "/form", params: { id } })}
        >
          <Text style={styles.buttonText}>Edit</Text>
        </Pressable>

        <Pressable
          style={[styles.button, { backgroundColor: "#C0392B" }]}
          onPress={handleDelete}
        >
          <Text style={styles.buttonText}>Delete</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flexGrow: 1, padding: 20, backgroundColor: "#fff" },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  title: { fontSize: 24, fontWeight: "800", color: "#14213D", flex: 1 },
  badge: {
    backgroundColor: "#E6F4EA",
    color: "#1E7E34",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    fontWeight: "700",
  },
  infoBox: {
    marginTop: 16,
    padding: 14,
    borderRadius: 12,
    backgroundColor: "#F3F5FA",
  },
  infoLabel: { fontSize: 12, color: "#55627E", fontWeight: "700", marginTop: 6 },
  infoValue: { fontSize: 16, color: "#14213D", fontWeight: "600", marginTop: 2 },
  sectionTitle: { fontSize: 16, fontWeight: "700", color: "#14213D", marginTop: 20 },
  body: { fontSize: 15, marginTop: 6, lineHeight: 22, color: "#334155" },
  row: { flexDirection: "row", gap: 12, marginTop: 28 },
  button: { flex: 1, padding: 14, borderRadius: 12, alignItems: "center" },
  buttonText: { color: "#fff", fontWeight: "700", fontSize: 16 },
  error: { color: "#C0392B", padding: 20, fontWeight: "700" },
});