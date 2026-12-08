import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput } from "react-native";
import { api } from "../lib/api";

export default function LabFormScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const [name, setName] = useState("");
  const [building, setBuilding] = useState("");
  const [floor, setFloor] = useState("");
  const [roomNumber, setRoomNumber] = useState("");
  const [capacity, setCapacity] = useState("");
  const [status, setStatus] = useState("Available");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!id) return;
    api.get(id).then((lab) => {
      setName(lab.name);
      setBuilding(lab.building);
      setFloor(lab.floor);
      setRoomNumber(lab.roomNumber);
      setCapacity(String(lab.capacity));
      setStatus(lab.status);
      setDescription(lab.description);
    });
  }, [id]);

  async function save() {
    if (name.trim().length < 2) return setError("Lab name is required");
    if (!building.trim()) return setError("Building is required");
    if (!capacity.trim() || isNaN(Number(capacity))) {
      return setError("Capacity must be a number");
    }

    setSaving(true);
    setError("");
    try {
      const data = {
        name: name.trim(),
        building: building.trim(),
        floor: floor.trim(),
        roomNumber: roomNumber.trim(),
        capacity: Number(capacity),
        status: status.trim() || "Available",
        description: description.trim(),
      };
      if (id) await api.update(id, data);
      else await api.create(data);
      router.back();
    } catch (e) {
      setError((e as Error).message);
      setSaving(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.screen}>
      <TextInput style={styles.input} placeholder="Lab Name (e.g. Lab 4)" value={name} onChangeText={setName} />
      <TextInput style={styles.input} placeholder="Building (e.g. IAEMS Main Building)" value={building} onChangeText={setBuilding} />
      <TextInput style={styles.input} placeholder="Floor (e.g. 2nd Floor)" value={floor} onChangeText={setFloor} />
      <TextInput style={styles.input} placeholder="Room Number (e.g. 205)" value={roomNumber} onChangeText={setRoomNumber} />
      <TextInput style={styles.input} placeholder="Capacity (e.g. 40)" keyboardType="numeric" value={capacity} onChangeText={setCapacity} />
      <TextInput style={styles.input} placeholder="Status (Available / Maintenance)" value={status} onChangeText={setStatus} />
      <TextInput
        style={[styles.input, { height: 100, textAlignVertical: "top" }]}
        placeholder="Description (equipment, installed software...)"
        multiline
        value={description}
        onChangeText={setDescription}
      />

      {error !== "" && <Text style={styles.error}>{error}</Text>}

      <Pressable style={[styles.button, saving && { opacity: 0.5 }]} onPress={save} disabled={saving}>
        <Text style={styles.buttonText}>
          {saving ? "Saving…" : id ? "Save Changes" : "Add Lab"}
        </Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { padding: 20, gap: 12, backgroundColor: "#F3F5FA", flexGrow: 1 },
  input: {
    borderWidth: 1,
    borderColor: "#C9D2E3",
    borderRadius: 10,
    padding: 12,
    fontSize: 16,
    backgroundColor: "#fff",
  },
  error: { color: "#C0392B", fontWeight: "700" },
  button: {
    backgroundColor: "#1B335B",
    padding: 15,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 6,
  },
  buttonText: { color: "#fff", fontWeight: "700", fontSize: 17 },
});