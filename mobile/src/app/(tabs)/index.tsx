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
import { api } from "../../lib/api";
import { Lab } from "../../models/lab";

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

  const totalPcs = labs.reduce((s, l) => s + l.capacity, 0);

  if (loading && labs.length === 0) {
    return <ActivityIndicator size="large" color="#1B335B" style={{ marginTop: 40 }} />;
  }

  return (
    <View style={styles.screen}>
      {/* Mini Stats Banner */}
      <View style={styles.banner}>
        <View style={styles.statBox}>
          <Text style={styles.statNum}>{labs.length}</Text>
          <Text style={styles.statLabel}>Labs</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={[styles.statNum, { color: "#34D399" }]}>
            {labs.filter((l) => l.status === "Available").length}
          </Text>
          <Text style={styles.statLabel}>Available</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={[styles.statNum, { color: "#60A5FA" }]}>{totalPcs}</Text>
          <Text style={styles.statLabel}>Total PCs</Text>
        </View>
      </View>

      {error !== "" && <Text style={styles.error}>Could not load: {error}</Text>}

      <View style={styles.controls}>
        <TextInput
          style={styles.search}
          placeholder="Search labs or software..."
          value={search}
          onChangeText={setSearch}
        />
        <Pressable style={styles.addButton} onPress={() => router.push("/form")}>
          <Text style={styles.addText}>+ Add</Text>
        </Pressable>
      </View>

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
              🏢 {item.building} · {item.floor} · Room {item.roomNumber}
            </Text>
            <Text style={styles.capacity}>💻 {item.capacity} Workstations</Text>
          </Pressable>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 12, backgroundColor: "#F3F5FA" },
  banner: {
    flexDirection: "row",
    backgroundColor: "#1B335B",
    borderRadius: 14,
    padding: 12,
    marginBottom: 10,
    justifyContent: "space-around",
  },
  statBox: { alignItems: "center" },
  statNum: { color: "#fff", fontSize: 20, fontWeight: "800" },
  statLabel: { color: "#CBD5E1", fontSize: 11, fontWeight: "600" },
  controls: { flexDirection: "row", gap: 8, marginBottom: 8 },
  search: {
    flex: 1,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#D1D9E6",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
  },
  addButton: {
    backgroundColor: "#2563EB",
    paddingHorizontal: 16,
    borderRadius: 10,
    justifyContent: "center",
  },
  addText: { color: "#fff", fontSize: 14, fontWeight: "700" },
  card: {
    flex: 1,
    margin: 5,
    padding: 16,
    borderRadius: 14,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#E5EAF2",
  },
  cardHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  title: { fontSize: 17, fontWeight: "800", color: "#14213D", flex: 1 },
  badge: {
    backgroundColor: "#E6F4EA",
    color: "#1E7E34",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    fontSize: 11,
    fontWeight: "700",
  },
  meta: { color: "#55627E", marginTop: 6, fontSize: 13 },
  capacity: { color: "#1B335B", marginTop: 4, fontWeight: "700", fontSize: 13 },
  empty: { textAlign: "center", color: "#55627E", marginTop: 30 },
  error: { color: "#C0392B", fontWeight: "700", marginBottom: 8 },
});