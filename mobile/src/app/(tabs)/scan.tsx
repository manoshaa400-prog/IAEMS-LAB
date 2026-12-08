import { CameraView, useCameraPermissions } from "expo-camera";
import { router } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

export default function ScanScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);

  if (!permission) return <View style={styles.center} />;

  if (!permission.granted) {
    return (
      <View style={styles.center}>
        <Text style={styles.msg}>Camera permission is needed to scan Lab QR codes.</Text>
        <Pressable style={styles.btn} onPress={requestPermission}>
          <Text style={styles.btnText}>Allow Camera</Text>
        </Pressable>
      </View>
    );
  }

  function handleScan({ data }: { data: string }) {
    if (scanned) return;

    const match = data.match(/\/labs\/(\d+)/) || data.match(/^(\d+)$/);
    if (match) {
      setScanned(true);
      router.push({ pathname: "/lab/[id]", params: { id: match[1] } });
    }
  }

  return (
    <View style={{ flex: 1 }}>
      <CameraView
        style={StyleSheet.absoluteFill}
        barcodeScannerSettings={{ barcodeTypes: ["qr"] }}
        onBarcodeScanned={scanned ? undefined : handleScan}
      />
      <View style={styles.overlay}>
        <Text style={styles.overlayText}>Point camera at any IAEMS Lab QR Code</Text>
        {scanned && (
          <Pressable style={styles.btn} onPress={() => setScanned(false)}>
            <Text style={styles.btnText}>Scan Another QR</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: "center", alignItems: "center", padding: 24, backgroundColor: "#F3F5FA" },
  msg: { textAlign: "center", fontSize: 16, color: "#14213D", marginBottom: 16 },
  overlay: {
    position: "absolute",
    bottom: 40,
    left: 20,
    right: 20,
    backgroundColor: "rgba(20,37,68,0.88)",
    padding: 16,
    borderRadius: 14,
    alignItems: "center",
    gap: 10,
  },
  overlayText: { color: "#fff", fontWeight: "700", textAlign: "center" },
  btn: { backgroundColor: "#2563EB", paddingHorizontal: 20, paddingVertical: 12, borderRadius: 10 },
  btnText: { color: "#fff", fontWeight: "700" },
});