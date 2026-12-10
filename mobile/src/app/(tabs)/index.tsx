import { Ionicons } from "@expo/vector-icons";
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

const FILTERS = ["All", "Available", "Maintenance"] as const;

export default function LabsScreen() {
  const { width } = useWindowDimensions();
  const columns = width > 600 ? 2 : 1;

  const [labs, setLabs] = useState<Lab[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("All");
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

  const q = search.trim().toLowerCase();
  const filtered = labs.filter((l) => {
    const matchesStatus =
      statusFilter === "All" ||
      (statusFilter === "Available" && l.status === "Available") ||
      (statusFilter === "Maintenance" && l.status !== "Available");

    const matchesQuery =
      !q ||
      l.name.toLowerCase().includes(q) ||
      l.building.toLowerCase().includes(q) ||
      l.roomNumber.toLowerCase().includes(q) ||
      l.description.toLowerCase().includes(q);

    return matchesStatus && matchesQuery;
  });

  const availableCount = labs.filter((l) => l.status === "Available").length;
  const totalPcs = labs.reduce((s, l) => s + l.capacity, 0);

  if (loading && labs.length === 0) {
    return (
      <View style={styles.loaderWrap}>
        <ActivityIndicator size="large" color="#0B1736" />
        <Text style={styles.loaderText}>Syncing IAEMS laboratories...</Text>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      {/* Command Stats Banner */}
      <View style={styles.banner}>
        <View style={styles.bannerTop}>
          <View>
            <Text style={styles.bannerKicker}>LIVE CAMPUS DIRECTORY</Text>
            <Text style={styles.bannerTitle}>Laboratory Command</Text>
          </View>
          <View style={styles.livePill}>
            <View style={styles.liveDot} />
            <Text style={styles.liveText}>Online</Text>
          </View>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statNum}>{labs.length}</Text>
            <Text style={styles.statLabel}>Total Labs</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={[styles.statNum, { color: "#34D399" }]}>{availableCount}</Text>
            <Text style={styles.statLabel}>Available</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={[styles.statNum, { color: "#60A5FA" }]}>{totalPcs}</Text>
            <Text style={styles.statLabel}>Total PCs</Text>
          </View>
        </View>
      </View>

      {error !== "" && (
        <View style={styles.errorBox}>
          <Ionicons name="alert-circle-outline" size={18} color="#B91C1C" />
          <Text style={styles.errorText}>Could not load: {error}</Text>
        </View>
      )}

      {/* Search + Add Action */}
      <View style={styles.controls}>
        <View style={styles.searchWrap}>
          <Ionicons name="search-outline" size={18} color="#64748B" />
          <TextInput
            style={styles.search}
            placeholder="Search lab, building, room, or tool..."
            placeholderTextColor="#94A3B8"
            value={search}
            onChangeText={setSearch}
          />
          {search !== "" && (
            <Pressable onPress={() => setSearch("")} hitSlop={8}>
              <Ionicons name="close-circle" size={18} color="#94A3B8" />
            </Pressable>
          )}
        </View>

        <Pressable
          style={({ pressed }) => [styles.addButton, pressed && styles.pressed]}
          onPress={() => router.push("/form")}
        >
          <Ionicons name="add" size={18} color="#FFFFFF" />
          <Text style={styles.addText}>Add</Text>
        </Pressable>
      </View>

      {/* Status Filter Pills */}
      <View style={styles.filterRow}>
        {FILTERS.map((tab) => {
          const active = statusFilter === tab;
          return (
            <Pressable
              key={tab}
              onPress={() => setStatusFilter(tab)}
              style={[styles.filterPill, active && styles.filterPillActive]}
            >
              <Text style={[styles.filterText, active && styles.filterTextActive]}>
                {tab}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Labs Grid */}
      <FlatList
        key={columns}
        numColumns={columns}
        data={filtered}
        keyExtractor={(item) => String(item.id)}
        refreshing={loading}
        onRefresh={load}
        contentContainerStyle={styles.listContent}
        columnWrapperStyle={columns > 1 ? { gap: 10 } : undefined}
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Ionicons name="layers-outline" size={28} color="#94A3B8" />
            <Text style={styles.emptyTitle}>No laboratories found</Text>
            <Text style={styles.emptySub}>Try another keyword or switch status filter.</Text>
          </View>
        }
        renderItem={({ item }) => {
          const isAvail = item.status === "Available";
          const capacityPct = Math.min(100, Math.round((item.capacity / 60) * 100));

          return (
            <Pressable
              style={({ pressed }) => [
                styles.card,
                columns > 1 && { flex: 1 },
                pressed && styles.cardPressed,
              ]}
              onPress={() =>
                router.push({ pathname: "/lab/[id]", params: { id: String(item.id) } })
              }
            >
              <View style={styles.cardTop}>
                <View style={{ flex: 1, paddingRight: 8 }}>
                  <Text style={styles.buildingTag}>{item.building}</Text>
                  <Text style={styles.title} numberOfLines={1}>
                    {item.name}
                  </Text>
                </View>

                <View
                  style={[
                    styles.statusBadge,
                    isAvail ? styles.statusAvail : styles.statusMaint,
                  ]}
                >
                  <View
                    style={[
                      styles.statusDot,
                      { backgroundColor: isAvail ? "#10B981" : "#F59E0B" },
                    ]}
                  />
                  <Text
                    style={[
                      styles.statusText,
                      { color: isAvail ? "#047857" : "#B45309" },
                    ]}
                  >
                    {item.status}
                  </Text>
                </View>
              </View>

              <View style={styles.metaRow}>
                <View style={styles.metaChip}>
                  <Ionicons name="business-outline" size={13} color="#475569" />
                  <Text style={styles.metaText}>{item.floor}</Text>
                </View>
                <View style={styles.metaChip}>
                  <Ionicons name="location-outline" size={13} color="#475569" />
                  <Text style={styles.metaText}>Room {item.roomNumber}</Text>
                </View>
              </View>

              {item.description ? (
                <Text style={styles.desc} numberOfLines={2}>
                  {item.description}
                </Text>
              ) : null}

              <View style={styles.footer}>
                <View style={styles.capHeader}>
                  <Text style={styles.capLabel}>Workstations</Text>
                  <Text style={styles.capValue}>{item.capacity} PCs</Text>
                </View>
                <View style={styles.progressTrack}>
                  <View style={[styles.progressFill, { width: `${capacityPct}%` }]} />
                </View>
                <View style={styles.cardLinkRow}>
                  <Text style={styles.qrHint}>QR Ready</Text>
                  <View style={styles.inspectRow}>
                    <Text style={styles.inspectText}>Details & QR</Text>
                    <Ionicons name="arrow-forward" size={14} color="#2563EB" />
                  </View>
                </View>
              </View>
            </Pressable>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingHorizontal: 14, paddingTop: 12, backgroundColor: "#F8FAFC" },
  loaderWrap: { flex: 1, justifyContent: "center", alignItems: "center", gap: 10 },
  loaderText: { fontSize: 13, fontWeight: "600", color: "#64748B" },
  banner: {
    backgroundColor: "#0B1736",
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#1E293B",
  },
  bannerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  bannerKicker: {
    color: "#93C5FD",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.8,
  },
  bannerTitle: { color: "#FFFFFF", fontSize: 19, fontWeight: "800", marginTop: 2 },
  livePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(16, 185, 129, 0.16)",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "rgba(52, 211, 153, 0.35)",
  },
  liveDot: { width: 7, height: 7, borderRadius: 999, backgroundColor: "#34D399" },
  liveText: { color: "#A7F3D0", fontSize: 11, fontWeight: "700" },
  statsRow: { flexDirection: "row", gap: 8 },
  statCard: {
    flex: 1,
    backgroundColor: "rgba(255, 255, 255, 0.07)",
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 8,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.08)",
  },
  statNum: { color: "#FFFFFF", fontSize: 20, fontWeight: "800" },
  statLabel: { color: "#CBD5E1", fontSize: 11, fontWeight: "600", marginTop: 2 },
  errorBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#FEF2F2",
    borderColor: "#FECACA",
    borderWidth: 1,
    borderRadius: 12,
    padding: 10,
    marginBottom: 10,
  },
  errorText: { color: "#B91C1C", fontSize: 12, fontWeight: "700", flex: 1 },
  controls: { flexDirection: "row", gap: 8, marginBottom: 10 },
  searchWrap: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 44,
  },
  search: { flex: 1, fontSize: 14, color: "#0F172A" },
  addButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#2563EB",
    paddingHorizontal: 14,
    borderRadius: 12,
    height: 44,
  },
  addText: { color: "#FFFFFF", fontSize: 13, fontWeight: "800" },
  pressed: { opacity: 0.88 },
  filterRow: { flexDirection: "row", gap: 8, marginBottom: 12 },
  filterPill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  filterPillActive: { backgroundColor: "#0B1736", borderColor: "#0B1736" },
  filterText: { fontSize: 12, fontWeight: "700", color: "#475569" },
  filterTextActive: { color: "#FFFFFF" },
  listContent: { paddingBottom: 24, gap: 10 },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 15,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  cardPressed: { borderColor: "#93C5FD", backgroundColor: "#F8FAFF" },
  cardTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  buildingTag: {
    fontSize: 10,
    fontWeight: "800",
    color: "#64748B",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  title: { fontSize: 16, fontWeight: "800", color: "#0F172A", marginTop: 2 },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  statusAvail: { backgroundColor: "#ECFDF5" },
  statusMaint: { backgroundColor: "#FFFBEB" },
  statusDot: { width: 6, height: 6, borderRadius: 999 },
  statusText: { fontSize: 11, fontWeight: "800" },
  metaRow: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 10 },
  metaChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#F1F5F9",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  metaText: { fontSize: 12, fontWeight: "600", color: "#475569" },
  desc: { fontSize: 13, color: "#64748B", lineHeight: 18, marginTop: 10 },
  footer: { marginTop: 12, paddingTop: 10, borderTopWidth: 1, borderTopColor: "#F1F5F9" },
  capHeader: { flexDirection: "row", justifyContent: "space-between", marginBottom: 6 },
  capLabel: { fontSize: 11, fontWeight: "700", color: "#64748B" },
  capValue: { fontSize: 12, fontWeight: "800", color: "#0F172A" },
  progressTrack: {
    height: 6,
    borderRadius: 999,
    backgroundColor: "#E2E8F0",
    overflow: "hidden",
  },
  progressFill: { height: "100%", borderRadius: 999, backgroundColor: "#2563EB" },
  cardLinkRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 10,
  },
  qrHint: { fontSize: 11, fontWeight: "700", color: "#94A3B8" },
  inspectRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  inspectText: { fontSize: 12, fontWeight: "800", color: "#2563EB" },
  emptyBox: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 28,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    gap: 6,
    marginTop: 10,
  },
  emptyTitle: { fontSize: 15, fontWeight: "800", color: "#0F172A" },
  emptySub: { fontSize: 12, color: "#64748B" },
});