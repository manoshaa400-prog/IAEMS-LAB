import { router } from "expo-router";
import { useEffect, useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { api } from "../../lib/api";

export default function SoftwareScreen() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<any[]>([]);

  function load(q = "") {
    api.searchSoftware(q).then(setResults).catch(() => {});
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <View style={styles.screen}>
      <View style={styles.searchRow}>
        <TextInput
          style={styles.input}
          placeholder="Search software (e.g. MATLAB, VS Code)..."
          value={query}
          onChangeText={setQuery}
        />
        <Pressable style={styles.btn} onPress={() => load(query)}>
          <Text style={styles.btnText}>Search</Text>
        </Pressable>
      </View>

      <FlatList
        data={results}
        keyExtractor={(item) => String(item.id)}
        ListEmptyComponent={<Text style={styles.empty}>No software found.</Text>}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.header}>
              <Text style={styles.title}>💻 {item.name}</Text>
              <Text style={styles.version}>v{item.version}</Text>
            </View>
            <Text style={styles.sub}>Installed in:</Text>
            <View style={styles.tags}>
              {item.labs?.map((l: any) => (
                <Pressable
                  key={l.lab.id}
                  style={styles.tag}
                  onPress={() =>
                    router.push({ pathname: "/lab/[id]", params: { id: String(l.lab.id) } })
                  }
                >
                  <Text style={styles.tagText}>
                    {l.lab.name} (Room {l.lab.roomNumber})
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 14, backgroundColor: "#F3F5FA" },
  searchRow: { flexDirection: "row", gap: 8, marginBottom: 12 },
  input: { flex: 1, backgroundColor: "#fff", borderRadius: 10, padding: 11, borderWidth: 1, borderColor: "#D1D9E6" },
  btn: { backgroundColor: "#1B335B", borderRadius: 10, paddingHorizontal: 16, justifyContent: "center" },
  btnText: { color: "#fff", fontWeight: "700" },
  card: { backgroundColor: "#fff", borderRadius: 14, padding: 16, marginBottom: 10, borderWidth: 1, borderColor: "#E5EAF2" },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  title: { fontSize: 17, fontWeight: "800", color: "#14213D" },
  version: { backgroundColor: "#EFF6FF", color: "#1D4ED8", paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6, fontSize: 12, fontWeight: "700" },
  sub: { fontSize: 12, color: "#64748B", marginTop: 10, fontWeight: "700" },
  tags: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 6 },
  tag: { backgroundColor: "#F1F5F9", paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8 },
  tagText: { color: "#1B335B", fontWeight: "700", fontSize: 12 },
  empty: { textAlign: "center", color: "#64748B", marginTop: 30 },
});