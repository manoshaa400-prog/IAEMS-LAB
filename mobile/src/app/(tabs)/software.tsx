import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { api } from "../../lib/api";

const QUICK_TAGS = ["MATLAB", "VS Code", "Python", "Adobe", "Blender"];

export default function SoftwareScreen() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  async function load(q = "") {
    try {
      setLoading(true);
      const data = await api.searchSoftware(q);
      setResults(Array.isArray(data) ? data : []);
    } catch {
      // keep current state on network error
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <View style={styles.screen}>
      {/* Search Card */}
      <View style={styles.searchCard}>
        <View style={styles.searchRow}>
          <View style={styles.inputWrap}>
            <Ionicons name="search-outline" size={18} color="#64748B" />
            <TextInput
              style={styles.input}
              placeholder="Search software (e.g. MATLAB, VS Code)..."
              placeholderTextColor="#94A3B8"
              value={query}
              onChangeText={setQuery}
              onSubmitEditing={() => load(query)}
              returnKeyType="search"
            />
            {query !== "" && (
              <Pressable
                onPress={() => {
                  setQuery("");
                  load("");
                }}
                hitSlop={8}
              >
                <Ionicons name="close-circle" size={18} color="#94A3B8" />
              </Pressable>
            )}
          </View>

          <Pressable
            style={({ pressed }) => [styles.btn, pressed && styles.pressed]}
            onPress={() => load(query)}
          >
            <Text style={styles.btnText}>Search</Text>
          </Pressable>
        </View>

        <View style={styles.tagsRow}>
          {QUICK_TAGS.map((tag) => {
            const active = query.toLowerCase() === tag.toLowerCase();
            return (
              <Pressable
                key={tag}
                style={[styles.quickChip, active && styles.quickChipActive]}
                onPress={() => {
                  setQuery(tag);
                  load(tag);
                }}
              >
                <Text style={[styles.quickChipText, active && styles.quickChipTextActive]}>
                  {tag}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#0B1736" style={{ marginTop: 32 }} />
      ) : (
        <FlatList
          data={results}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <Ionicons name="cube-outline" size={28} color="#94A3B8" />
              <Text style={styles.empty}>No software found.</Text>
            </View>
          }
          renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={styles.header}>
                <View style={styles.titleRow}>
                  <View style={styles.iconBox}>
                    <Ionicons name="laptop-outline" size={18} color="#2563EB" />
                  </View>
                  <Text style={styles.title}>{item.name}</Text>
                </View>

                {item.version ? (
                  <View style={styles.versionBadge}>
                    <Text style={styles.version}>v{item.version}</Text>
                  </View>
                ) : null}
              </View>

              <Text style={styles.sub}>INSTALLED IN LABORATORIES</Text>
              <View style={styles.tags}>
                {item.labs?.length ? (
                  item.labs.map((l: any) => (
                    <Pressable
                      key={l.lab.id}
                      style={({ pressed }) => [styles.tag, pressed && styles.tagPressed]}
                      onPress={() =>
                        router.push({ pathname: "/lab/[id]", params: { id: String(l.lab.id) } })
                      }
                    >
                      <Ionicons name="location-outline" size={13} color="#1E3A8A" />
                      <Text style={styles.tagText}>
                        {l.lab.name} (Room {l.lab.roomNumber})
                      </Text>
                    </Pressable>
                  ))
                ) : (
                  <Text style={styles.noLabText}>Not linked to any lab yet</Text>
                )}
              </View>
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingHorizontal: 14, paddingTop: 12, backgroundColor: "#F8FAFC" },
  searchCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    gap: 10,
  },
  searchRow: { flexDirection: "row", gap: 8 },
  inputWrap: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#F8FAFC",
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 44,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  input: { flex: 1, fontSize: 14, color: "#0F172A" },
  btn: {
    backgroundColor: "#0B1736",
    borderRadius: 12,
    paddingHorizontal: 16,
    justifyContent: "center",
    height: 44,
  },
  btnText: { color: "#FFFFFF", fontWeight: "800", fontSize: 13 },
  pressed: { opacity: 0.88 },
  tagsRow: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  quickChip: {
    backgroundColor: "#F1F5F9",
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
  },
  quickChipActive: { backgroundColor: "#2563EB" },
  quickChipText: { fontSize: 12, fontWeight: "700", color: "#475569" },
  quickChipTextActive: { color: "#FFFFFF" },
  listContent: { paddingBottom: 24, gap: 10 },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 8 },
  titleRow: { flexDirection: "row", alignItems: "center", gap: 10, flex: 1 },
  iconBox: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: "#EFF6FF",
    justifyContent: "center",
    alignItems: "center",
  },
  title: { fontSize: 16, fontWeight: "800", color: "#0F172A", flex: 1 },
  versionBadge: {
    backgroundColor: "#EFF6FF",
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#DBEAFE",
  },
  version: { color: "#1D4ED8", fontSize: 11, fontWeight: "800" },
  sub: {
    fontSize: 11,
    color: "#64748B",
    marginTop: 12,
    fontWeight: "800",
    letterSpacing: 0.5,
  },
  tags: { flexDirection: "row", flexWrap: "wrap", gap: 7, marginTop: 8 },
  tag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "#EEF2FF",
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 10,
  },
  tagPressed: { backgroundColor: "#DBEAFE" },
  tagText: { color: "#1E3A8A", fontWeight: "700", fontSize: 12 },
  noLabText: { fontSize: 12, color: "#94A3B8", fontWeight: "600" },
  emptyBox: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 28,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    gap: 8,
    marginTop: 8,
  },
  empty: { textAlign: "center", color: "#64748B", fontWeight: "700", fontSize: 14 },
});