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

export default function BookingsScreen() {
  const [bookings, setBookings] = useState<any[]>([]);
  const [labId, setLabId] = useState("1");
  const [studentName, setStudentName] = useState("");
  const [studentCode, setStudentCode] = useState("");
  const [date, setDate] = useState("2026-12-17");
  const [startTime, setStartTime] = useState("10:00");
  const [endTime, setEndTime] = useState("12:00");
  const [msg, setMsg] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);

  const load = useCallback(() => {
    api.listBookings().then(setBookings).catch(() => {});
  }, []);

  useFocusEffect(load);

  async function submit() {
    setMsg("");
    setIsSuccess(false);
    try {
      await api.createBooking({
        labId: Number(labId),
        studentName,
        studentCode,
        date,
        startTime,
        endTime,
      });
      setStudentName("");
      setStudentCode("");
      setIsSuccess(true);
      setMsg("Booking submitted!");
      load();
    } catch (e) {
      setIsSuccess(false);
      setMsg((e as Error).message);
    }
  }

  return (
    <View style={styles.screen}>
      <View style={styles.form}>
        <View style={styles.formHeader}>
          <View style={styles.headerBadge}>
            <Ionicons name="calendar-outline" size={16} color="#2563EB" />
          </View>
          <Text style={styles.heading}>Book a Lab</Text>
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
            placeholder="Student ID"
            placeholderTextColor="#94A3B8"
            value={studentCode}
            onChangeText={setStudentCode}
          />
        </View>

        <TextInput
          style={styles.input}
          placeholder="Student Name"
          placeholderTextColor="#94A3B8"
          value={studentName}
          onChangeText={setStudentName}
        />

        <View style={styles.row}>
          <TextInput
            style={[styles.input, { flex: 2 }]}
            placeholder="YYYY-MM-DD"
            placeholderTextColor="#94A3B8"
            value={date}
            onChangeText={setDate}
          />
          <TextInput
            style={[styles.input, { flex: 1 }]}
            placeholder="10:00"
            placeholderTextColor="#94A3B8"
            value={startTime}
            onChangeText={setStartTime}
          />
          <TextInput
            style={[styles.input, { flex: 1 }]}
            placeholder="12:00"
            placeholderTextColor="#94A3B8"
            value={endTime}
            onChangeText={setEndTime}
          />
        </View>

        {msg !== "" && (
          <View style={[styles.msgBox, isSuccess ? styles.msgOkBox : styles.msgErrBox]}>
            <Text style={[styles.msg, isSuccess ? styles.msgOkText : styles.msgErrText]}>
              {msg}
            </Text>
          </View>
        )}

        <Pressable
          style={({ pressed }) => [styles.btn, pressed && styles.pressed]}
          onPress={submit}
        >
          <Text style={styles.btnText}>Submit Booking</Text>
        </Pressable>
      </View>

      <FlatList
        data={bookings}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.cardTop}>
              <Text style={styles.title} numberOfLines={1}>
                {item.lab?.name} · {item.studentName}
              </Text>
              <View style={styles.statusBadge}>
                <Text style={styles.statusBadgeText}>{item.status}</Text>
              </View>
            </View>

            <View style={styles.metaRow}>
              <Ionicons name="time-outline" size={13} color="#475569" />
              <Text style={styles.meta}>
                {item.date?.slice(0, 10)} · {item.startTime}–{item.endTime}
              </Text>
            </View>
          </View>
        )}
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
  title: { fontWeight: "800", color: "#0F172A", fontSize: 14, flex: 1 },
  statusBadge: {
    backgroundColor: "#ECFDF5",
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
  },
  statusBadgeText: { color: "#047857", fontSize: 11, fontWeight: "800" },
  metaRow: { flexDirection: "row", alignItems: "center", gap: 5, marginTop: 8 },
  meta: { color: "#475569", fontSize: 12, fontWeight: "600" },
});