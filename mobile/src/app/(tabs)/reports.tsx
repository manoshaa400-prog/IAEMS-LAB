import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { api } from "../../lib/api";

export default function ReportsScreen() {
  const [reports, setReports] = useState<any[]>([]);
  const [labId, setLabId] = useState("1");
  const [studentName, setStudentName] = useState("");
  const [equipment, setEquipment] = useState("");
  const [description, setDescription] = useState("");
  const [msg, setMsg] = useState("");

  const load = useCallback(() => {
    api.listReports().then(setReports).catch(() => {});
  }, []);

  useFocusEffect(load);

  async function submit() {
    setMsg("");
    try {
      await api.createReport({ labId: Number(labId), studentName, equipment, description });
      setStudentName("");
      setEquipment("");
      setDescription("");
      setMsg("Report submitted!");
      load();
    } catch (e) {
      setMsg((e as Error).message);
    }
  }

  return (
    <View style={styles.screen}>
      <View style={styles.form}>
        <Text style={styles.heading}>🛠 Report a Problem</Text>
        <View style={styles.row}>
          <TextInput style={[styles.input, { flex: 1 }]} placeholder="Lab ID (1)" value={labId} onChangeText={setLabId} keyboardType="numeric" />
          <TextInput style={[styles.input, { flex: 2 }]} placeholder="Your Name" value={studentName} onChangeText={setStudentName} />
        </View>
        <TextInput style={styles.input} placeholder="PC / Software (e.g. PC-05)" value={equipment} onChangeText={setEquipment} />
        <TextInput style={styles.input} placeholder="Describe the issue..." value={description} onChangeText={setDescription} />
        {msg !== "" && <Text style={styles.msg}>{msg}</Text>}
        <Pressable style={styles.btn} onPress={submit}>
          <Text style={styles.btnText}>Submit Report</Text>
        </Pressable>
      </View>

      <FlatList
        data={reports}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.title}>{item.lab?.name} · {item.equipment}</Text>
            <Text style={styles.desc}>{item.description}</Text>
            <Text style={styles.status}>Status: {item.status} · by {item.studentName}</Text>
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
  msg: { color: "#1E7E34", fontWeight: "700", fontSize: 12 },
  card: { backgroundColor: "#fff", padding: 14, borderRadius: 12, marginBottom: 8, borderWidth: 1, borderColor: "#E5EAF2" },
  title: { fontWeight: "800", color: "#14213D" },
  desc: { color: "#334155", marginTop: 4, fontSize: 13 },
  status: { color: "#1B335B", marginTop: 6, fontSize: 12, fontWeight: "700" },
});