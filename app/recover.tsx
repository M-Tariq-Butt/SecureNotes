// FILE: app/recover.tsx
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import * as SecureStore from "expo-secure-store";
import React, { useEffect, useState } from "react";
import { Alert, KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";

export default function RecoverPin() {
  const [question, setQuestion] = useState<string | null>(null);
  const [storedAnswer, setStoredAnswer] = useState<string | null>(null);
  const [userAnswer, setUserAnswer] = useState("");
  const [newPin, setNewPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [verified, setVerified] = useState(false);

  useEffect(() => {
    (async () => {
      const q = await SecureStore.getItemAsync("SECURITY_QUESTION");
      const a = await SecureStore.getItemAsync("SECURITY_ANSWER");
      setQuestion(q ?? null);
      setStoredAnswer(a ?? null);
    })();
  }, []);

  const verify = () => {
    if (!question || !storedAnswer) {
      Alert.alert("Recovery not set", "No security question found. You may need to reset the app.");
      return;
    }
    if (!userAnswer.trim()) {
      Alert.alert("Please type your answer.");
      return;
    }
    if (userAnswer.trim().toLowerCase() === storedAnswer) {
      setVerified(true);
    } else {
      Alert.alert("Incorrect answer", "Please try again.");
    }
  };

  const saveNewPin = async () => {
    if (newPin.length < 4 || confirmPin.length < 4) {
      Alert.alert("PIN must be 4 digits.");
      return;
    }
    if (newPin !== confirmPin) {
      Alert.alert("Not matched", "Both PINs must match.");
      return;
    }
    await SecureStore.setItemAsync("REAL_PIN", newPin);
    Alert.alert("Success", "Your PIN has been reset.");
    router.replace("/pin");
  };

  return (
    <LinearGradient colors={["#020617", "#0b1020", "#1e3a8a"]} style={{ flex: 1 }}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View style={styles.container}>
          {!verified ? (
            <>
              <Text style={styles.title}>Answer your security question</Text>
              <Text style={styles.question}>{question ?? "No question set"}</Text>
              <TextInput
                value={userAnswer}
                onChangeText={setUserAnswer}
                placeholder="Your answer"
                placeholderTextColor="#93c5fd"
                style={styles.input}
              />
              <TouchableOpacity style={styles.btn} onPress={verify}>
                <Text style={styles.btnText}>Verify</Text>
              </TouchableOpacity>
            </>
          ) : (
            <>
              <Text style={styles.title}>Set a new PIN</Text>
              <TextInput
                value={newPin}
                onChangeText={(t) => setNewPin(t.replace(/[^0-9]/g, ""))}
                keyboardType="number-pad"
                secureTextEntry
                placeholder="New PIN ••••"
                style={styles.input}
              />
              <TextInput
                value={confirmPin}
                onChangeText={(t) => setConfirmPin(t.replace(/[^0-9]/g, ""))}
                keyboardType="number-pad"
                secureTextEntry
                placeholder="Confirm ••••"
                style={styles.input}
              />
              <TouchableOpacity style={[styles.btn, { backgroundColor: "#22d3ee" }]} onPress={saveNewPin}>
                <Text style={[styles.btnText, { color: "#0b1020" }]}>Save New PIN</Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, alignItems: "center", justifyContent: "center" },
  title: { color: "#fff", fontSize: 22, fontWeight: "800", marginBottom: 12, textAlign: "center" },
  question: { color: "#bfdbfe", marginBottom: 12, textAlign: "center" },
  input: {
    width: "80%",
    backgroundColor: "rgba(255,255,255,0.08)",
    borderColor: "#60a5fa",
    borderWidth: 1.2,
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 12,
    color: "#fff",
    marginTop: 8,
    fontSize: 16,
  },
  btn: {
    marginTop: 16,
    backgroundColor: "#a78bfa",
    paddingVertical: 12,
    paddingHorizontal: 36,
    borderRadius: 28,
    shadowColor: "#a78bfa",
    shadowOpacity: 0.5,
    shadowRadius: 10,
  },
  btnText: { color: "#0b1020", fontWeight: "900" },
});
