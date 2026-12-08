import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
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

  const load = useCallback(() => {
    api.listBookings().then(setBookings).catch(() => {});
  }, []);

  useFocusEffect(load);

  async function submit() {
    setMsg("");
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
      setMsg("Booking submitted!");
      load();
    } catch (e) {
      setMsg((e as Error).message);
    }
  }

  return (
    <View style={styles.screen}>
      <View style={styles.form}>
        <Text style={styles.heading}>📅 Book a Lab</Text>
        <View style={styles.row}>
          <TextInput style={[styles.input, { flex: 1 }]} placeholder="Lab ID (1)" value={labId} onChangeText={setLabId} keyboardType="numeric" />
          <TextInput style={[styles.input, { flex: 2 }]} placeholder="Student ID" value={studentCode} onChangeText={setStudentCode} />
        </View>
        <TextInput style={styles.input} placeholder="Student Name" value={studentName} onChangeText={setStudentName} />
        <View style={styles.row}>
          <TextInput style={[styles.input, { flex: 2 }]} placeholder="YYYY-MM-DD" value={date} onChangeText={setDate} />
          <TextInput style={[styles.input, { flex: 1 }]} placeholder="10:00" value={startTime} onChangeText={setStartTime} />
          <TextInput style={[styles.input, { flex: 1 }]} placeholder="12:00" value={endTime} onChangeText={setEndTime} />
        </View>
        {msg !== "" && <Text style={styles.msg}>{msg}</Text>}
        <Pressable style={styles.btn} onPress={submit}>
          <Text style={styles.btnText}>Submit Booking</Text>
        </Pressable>
      </View>

      <FlatList
        data={bookings}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.title}>{item.lab?.name} · {item.studentName}</Text>
            <Text style={styles.meta}>
              🗓 {item.date?.slice(0, 10)} · {item.startTime}–{item.endTime} · {item.status}
            </Text>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 12, backgroundColor: "#F3F5FA" },
  form: { backgroundColor: "#fff", padding: 14, borderRadius: 14, gap: 8, marginBottom: 12, borderWidth: 1, borderColor: "#E5EAF2" },
  heading: { fontSize: 16, fontWeight: "800", color: "#14213D" },
  row: { flexDirection: "row", gap: 8 },
  input: { borderWidth: 1, borderColor: "#D1D9E6", borderRadius: 8, padding: 9, backgroundColor: "#fff", fontSize: 13 },
  btn: { backgroundColor: "#1B335B", padding: 12, borderRadius: 10, alignItems: "center" },
  btnText: { color: "#fff", fontWeight: "700" },
  msg: { color: "#C0392B", fontWeight: "700", fontSize: 12 },
  card: { backgroundColor: "#fff", padding: 14, borderRadius: 12, marginBottom: 8, borderWidth: 1, borderColor: "#E5EAF2" },
  title: { fontWeight: "800", color: "#14213D" },
  meta: { color: "#55627E", marginTop: 4, fontSize: 13 },
});