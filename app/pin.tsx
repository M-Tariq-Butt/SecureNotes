import { markUnlocked } from "@/utils/lock";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import * as SecureStore from "expo-secure-store";
import React, { useEffect, useState } from "react";
import { Alert, StyleSheet, Text, TextInput, TouchableOpacity } from "react-native";

export default function PinLogin() {
  const [pin, setPin] = useState("");
  const [wrong, setWrong] = useState(0);
  const [realPin, setRealPin] = useState<string | null>(null);
  const [decoyPin, setDecoyPin] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const r = await SecureStore.getItemAsync("REAL_PIN");
      const d = await SecureStore.getItemAsync("DECOY_PIN");
      setRealPin(r ?? null);
      setDecoyPin(d ?? null);
    })();
  }, []);

  const unlock = async () => {
    if (pin.length < 4) {
      Alert.alert("PIN must be at least 4 digits.");
      return;
    }

    if (decoyPin && pin === decoyPin) {
      setWrong(0);
      setPin("");
      await markUnlocked();
      router.replace("/decoyNotes");
      return;
    }

    if (realPin && pin === realPin) {
      setWrong(0);
      setPin("");
      await markUnlocked();
      router.replace("/(tabs)/notes");
      return;
    }

    const tries = wrong + 1;
    setWrong(tries);

    if (tries >= 3) {
      setWrong(0);
      setPin("");

      // 📸 CAPTURE INTRUDER → SAVE TO REAL NOTES MEDIA
      router.replace("/intruderCapture");
      return;
    }

    Alert.alert("Wrong PIN", `Try again. (${tries} wrong${tries === 1 ? "" : "s"})`);
    setPin("");
  };

  return (
    <LinearGradient colors={["#0f172a", "#111827", "#1d4ed8"]} style={styles.container}>
      <Text style={styles.title}>Enter your PIN</Text>

      <TextInput
        value={pin}
        onChangeText={(t) => setPin(t.replace(/[^0-9]/g, ""))}
        keyboardType="number-pad"
        secureTextEntry
        placeholder="••••"
        style={styles.input}
      />

      <TouchableOpacity style={styles.btn} onPress={unlock} activeOpacity={0.9}>
        <Text style={styles.btnText}>Unlock</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => router.push("/recover")}>
        <Text style={styles.link}>Forgot PIN? Recover</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => router.push("/settings")} style={{ marginTop: 8 }}>
        <Text style={[styles.link, { opacity: 0.7 }]}>Settings</Text>
      </TouchableOpacity>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, alignItems: "center", justifyContent: "center" },
  title: { color: "#fff", fontSize: 26, fontWeight: "800", marginBottom: 14 },
  input: {
    width: "70%",
    backgroundColor: "rgba(255,255,255,0.08)",
    borderColor: "#60a5fa",
    borderWidth: 1.2,
    borderRadius: 14,
    paddingVertical: 12,
    textAlign: "center",
    fontSize: 22,
    color: "#fff",
    letterSpacing: 8,
  },
  btn: {
    marginTop: 20,
    backgroundColor: "#22d3ee",
    paddingVertical: 14,
    paddingHorizontal: 40,
    borderRadius: 30,
  },
  btnText: { color: "#0b1020", fontSize: 16, fontWeight: "800" },
  link: { color: "#bfdbfe", marginTop: 18, textDecorationLine: "underline" },
});
