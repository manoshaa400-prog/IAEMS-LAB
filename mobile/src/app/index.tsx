import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from "react-native";
import { api } from "../lib/api";
import { Lab } from "../models/lab";

export default function LabsScreen() {
  const { width } = useWindowDimensions();
  const columns = width > 600 ? 2 : 1;

  const [labs, setLabs] = useState<Lab[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    setLoading(true);
    setError("");
    api
      .list()
      .then(setLabs)
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  useFocusEffect(load);

  const filtered = labs.filter(
    (l) =>
      l.name.toLowerCase().includes(search.toLowerCase()) ||
      l.building.toLowerCase().includes(search.toLowerCase()) ||
      l.description.toLowerCase().includes(search.toLowerCase())
  );

  if (loading && labs.length === 0) {
    return <ActivityIndicator size="large" color="#1B335B" style={{ marginTop: 40 }} />;
  }

  return (
    <View style={styles.screen}>
      {error !== "" && <Text style={styles.error}>Could not load: {error}</Text>}

      <TextInput
        style={styles.search}
        placeholder="Search labs or software (e.g. Lab 3, MATLAB, Adobe)..."
        value={search}
        onChangeText={setSearch}
      />

      <Pressable style={styles.addButton} onPress={() => router.push("/form")}>
        <Text style={styles.addText}>+ Add Lab</Text>
      </Pressable>

      <FlatList
        key={columns}
        numColumns={columns}
        data={filtered}
        keyExtractor={(item) => String(item.id)}
        refreshing={loading}
        onRefresh={load}
        ListEmptyComponent={<Text style={styles.empty}>No labs found.</Text>}
        renderItem={({ item }) => (
          <Pressable
            style={styles.card}
            onPress={() =>
              router.push({ pathname: "/lab/[id]", params: { id: String(item.id) } })
            }
          >
            <View style={styles.cardHeader}>
              <Text style={styles.title}>{item.name}</Text>
              <Text style={styles.badge}>{item.status}</Text>
            </View>
            <Text style={styles.meta}>
              {item.building} · {item.floor} · Room {item.roomNumber}
            </Text>
            <Text style={styles.capacity}>Capacity: {item.capacity} PCs</Text>
          </Pressable>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 12, backgroundColor: "#F3F5FA" },
  search: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#D1D9E6",
    borderRadius: 10,
    padding: 10,
    marginBottom: 10,
    fontSize: 15,
  },
  addButton: {
    backgroundColor: "#1B335B",
    padding: 14,
    borderRadius: 12,
    marginBottom: 10,
    alignItems: "center",
  },
  addText: { color: "#fff", fontSize: 16, fontWeight: "700" },
  card: {
    flex: 1,
    margin: 6,
    padding: 16,
    borderRadius: 12,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#E5EAF2",
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  title: { fontSize: 18, fontWeight: "700", color: "#14213D", flex: 1 },
  badge: {
    backgroundColor: "#E6F4EA",
    color: "#1E7E34",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    fontSize: 12,
    fontWeight: "700",
  },
  meta: { color: "#55627E", marginTop: 6, fontSize: 14 },
  capacity: { color: "#1B335B", marginTop: 4, fontWeight: "600", fontSize: 13 },
  empty: { textAlign: "center", color: "#55627E", marginTop: 30 },
  error: { color: "#C0392B", fontWeight: "700", marginBottom: 8 },
});