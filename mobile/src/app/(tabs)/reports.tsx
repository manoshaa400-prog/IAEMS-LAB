import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { api } from "../../lib/api";

export default function ReportsScreen() {
  const [reports, setReports] = useState<any[]>([]);
  const [labId, setLabId] = useState("1");
  const [studentName, setStudentName] = useState("");
  const [equipment, setEquipment] = useState("");
  const [description, setDescription] = useState("");
  const [msg, setMsg] = useState("");
  const [isError, setIsError] = useState(false);

  const load = useCallback(() => {
    api.listReports().then(setReports).catch(() => {});
  }, []);

  useFocusEffect(load);

  async function submit() {
    setMsg("");
    setIsError(false);
    try {
      await api.createReport({ labId: Number(labId), studentName, equipment, description });
      setStudentName("");
      setEquipment("");
      setDescription("");
      setMsg("Report submitted!");
      load();
    } catch (e) {
      setIsError(true);
      setMsg((e as Error).message);
    }
  }

  return (
    <View style={styles.screen}>
      <View style={styles.form}>
        <View style={styles.formHeader}>
          <View style={styles.headerBadge}>
            <Ionicons name="construct-outline" size={16} color="#2563EB" />
          </View>
          <Text style={styles.heading}>Report a Problem</Text>
        </View>

        <View style={styles.row}>
          <TextInput
            style={[styles.input, { flex: 1 }]}
            placeholder="Lab ID (1)"
            placeholderTextColor="#94A3B8"
            value={labId}
            onChangeText={setLabId}
            keyboardType="numeric"
          />
          <TextInput
            style={[styles.input, { flex: 2 }]}
            placeholder="Your Name"
            placeholderTextColor="#94A3B8"
            value={studentName}
            onChangeText={setStudentName}
          />
        </View>

        <TextInput
          style={styles.input}
          placeholder="PC / Software (e.g. PC-05)"
          placeholderTextColor="#94A3B8"
          value={equipment}
          onChangeText={setEquipment}
        />

        <TextInput
          style={styles.input}
          placeholder="Describe the issue..."
          placeholderTextColor="#94A3B8"
          value={description}
          onChangeText={setDescription}
        />

        {msg !== "" && (
          <View style={[styles.msgBox, isError ? styles.msgErrBox : styles.msgOkBox]}>
            <Text style={[styles.msg, isError ? styles.msgErrText : styles.msgOkText]}>
              {msg}
            </Text>
          </View>
        )}

        <Pressable
          style={({ pressed }) => [styles.btn, pressed && styles.pressed]}
          onPress={submit}
        >
          <Text style={styles.btnText}>Submit Report</Text>
        </Pressable>
      </View>

      <FlatList
        data={reports}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => {
          const isResolved = item.status === "Resolved";
          const isProgress = item.status === "In Progress";
          return (
            <View style={styles.card}>
              <View style={styles.cardTop}>
                <Text style={styles.title} numberOfLines={1}>
                  {item.lab?.name} · {item.equipment}
                </Text>
                <View
                  style={[
                    styles.statusPill,
                    isResolved
                      ? styles.pillResolved
                      : isProgress
                        ? styles.pillProgress
                        : styles.pillOpen,
                  ]}
                >
                  <Text
                    style={[
                      styles.statusPillText,
                      isResolved
                        ? styles.textResolved
                        : isProgress
                          ? styles.textProgress
                          : styles.textOpen,
                    ]}
                  >
                    {item.status}
                  </Text>
                </View>
              </View>

              <Text style={styles.desc}>{item.description}</Text>

              <View style={styles.metaFooter}>
                <Ionicons name="person-outline" size={13} color="#64748B" />
                <Text style={styles.status}>Reported by {item.studentName}</Text>
              </View>
            </View>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingHorizontal: 14, paddingTop: 12, backgroundColor: "#F8FAFC" },
  form: {
    backgroundColor: "#FFFFFF",
    padding: 15,
    borderRadius: 16,
    gap: 9,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  formHeader: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 2 },
  headerBadge: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: "#EFF6FF",
    justifyContent: "center",
    alignItems: "center",
  },
  heading: { fontSize: 16, fontWeight: "800", color: "#0F172A" },
  row: { flexDirection: "row", gap: 8 },
  input: {
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 11,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: "#F8FAFC",
    fontSize: 13,
    color: "#0F172A",
  },
  btn: {
    backgroundColor: "#0B1736",
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 2,
  },
  btnText: { color: "#FFFFFF", fontWeight: "800", fontSize: 13 },
  pressed: { opacity: 0.88 },
  msgBox: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10 },
  msgOkBox: { backgroundColor: "#ECFDF5" },
  msgErrBox: { backgroundColor: "#FEF2F2" },
  msg: { fontWeight: "700", fontSize: 12 },
  msgOkText: { color: "#047857" },
  msgErrText: { color: "#B91C1C" },
  listContent: { paddingBottom: 24, gap: 9 },
  card: {
    backgroundColor: "#FFFFFF",
    padding: 15,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  cardTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 8 },
  title: { fontWeight: "800", color: "#0F172A", fontSize: 15, flex: 1 },
  statusPill: { paddingHorizontal: 9, paddingVertical: 3, borderRadius: 999 },
  pillOpen: { backgroundColor: "#FEF2F2" },
  pillProgress: { backgroundColor: "#FFFBEB" },
  pillResolved: { backgroundColor: "#ECFDF5" },
  statusPillText: { fontSize: 11, fontWeight: "800" },
  textOpen: { color: "#B91C1C" },
  textProgress: { color: "#B45309" },
  textResolved: { color: "#047857" },
  desc: { color: "#475569", marginTop: 8, fontSize: 13, lineHeight: 18 },
  metaFooter: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
  },
  status: { color: "#64748B", fontSize: 12, fontWeight: "700" },
});