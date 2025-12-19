// FILE: app/createPin.tsx
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useState } from "react";
import { Alert, StyleSheet, Text, TextInput, TouchableOpacity } from "react-native";

export default function CreatePin() {
  const [pin, setPin] = useState("");

  const next = () => {
    if (pin.length < 4) { Alert.alert("PIN must be 4 digits."); return; }
    router.push({ pathname: "/confirmPin", params: { pin } });
  };

  return (
    <LinearGradient colors={["#111827", "#1f2937", "#0ea5e9"]} style={styles.container}>
      <Text style={styles.title}>Create your PIN</Text>
      <Text style={styles.caption}>This protects your real notes.</Text>

      <TextInput
        value={pin}
        onChangeText={(t) => setPin(t.replace(/[^0-9]/g, ""))}
        keyboardType="number-pad"
        secureTextEntry
        placeholder="••••"
        style={styles.input}
      />

      <TouchableOpacity style={styles.btn} onPress={next} activeOpacity={0.9}>
        <Text style={styles.btnText}>Continue</Text>
      </TouchableOpacity>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, alignItems: "center", justifyContent: "center" },
  title: { color: "#fff", fontSize: 26, fontWeight: "800" },
  caption: { color: "#c7d2fe", marginTop: 6, marginBottom: 24 },
  input: {
    width: "70%", backgroundColor: "rgba(255,255,255,0.1)", borderColor: "#60a5fa", borderWidth: 1.2,
    borderRadius: 14, paddingVertical: 12, textAlign: "center", fontSize: 22, color: "#fff", letterSpacing: 8,
  },
  btn: {
    marginTop: 20, backgroundColor: "#06b6d4", paddingVertical: 14, paddingHorizontal: 34,
    borderRadius: 30, shadowColor: "#06b6d4", shadowOpacity: 0.7, shadowRadius: 12,
  },
  btnText: { color: "#081229", fontSize: 16, fontWeight: "800" },
});
