// FILE: app/confirmPin.tsx
import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import * as SecureStore from "expo-secure-store";
import React, { useState } from "react";
import { Alert, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";

const QUESTIONS = [
  "What is your birth city?",
  "What is your favorite teacher’s name?",
  "What is your pet’s name?",
  "What is your mother’s maiden name?",
];

export default function ConfirmPin() {
  const { pin: firstPin } = useLocalSearchParams<{ pin: string }>();
  const [confirm, setConfirm] = useState("");
  const [qIndex, setQIndex] = useState(0);
  const [answer, setAnswer] = useState("");

  const cycleQuestion = () => setQIndex((i) => (i + 1) % QUESTIONS.length);

  const save = async () => {
    if (confirm.length < 4) { Alert.alert("PIN must be 4 digits."); return; }
    if (confirm !== firstPin) {
      Alert.alert("Not matched", "Please enter the same PIN again.");
      setConfirm("");
      return;
    }
    if (!answer.trim()) {
      Alert.alert("Please provide an answer to the security question.");
      return;
    }

    // Store PIN + recovery question/answer
    await SecureStore.setItemAsync("REAL_PIN", confirm);
    await SecureStore.setItemAsync("SECURITY_QUESTION", QUESTIONS[qIndex]);
    await SecureStore.setItemAsync("SECURITY_ANSWER", answer.trim().toLowerCase());

    Alert.alert("Success", "Your PIN and recovery question have been set.");
    router.replace("/pin");
  };

  return (
    <LinearGradient colors={["#0b1020", "#1e1b4b", "#4f46e5"]} style={styles.container}>
      <Text style={styles.title}>Confirm your PIN</Text>
      <Text style={styles.caption}>Type the same 4 digits again.</Text>

      <TextInput
        value={confirm}
        onChangeText={(t) => setConfirm(t.replace(/[^0-9]/g, ""))}
        keyboardType="number-pad"
        secureTextEntry
        placeholder="••••"
        style={styles.input}
      />

      <View style={styles.card}>
        <Text style={styles.qTitle}>Security Question</Text>
        <Text style={styles.qText}>{QUESTIONS[qIndex]}</Text>

        <TouchableOpacity onPress={cycleQuestion} style={styles.changeQBtn}>
          <Text style={styles.changeQText}>Change question</Text>
        </TouchableOpacity>

        <TextInput
          value={answer}
          onChangeText={(t) => setAnswer(t)}
          placeholder="Your answer (case-insensitive)"
          style={styles.answerInput}
          placeholderTextColor="#a5b4fc"
        />
      </View>

      <TouchableOpacity style={styles.btn} onPress={save} activeOpacity={0.9}>
        <Text style={styles.btnText}>Save & Continue</Text>
      </TouchableOpacity>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, alignItems: "center", justifyContent: "center" },
  title: { color: "#fff", fontSize: 26, fontWeight: "800" },
  caption: { color: "#c7d2fe", marginTop: 6, marginBottom: 18 },
  input: {
    width: "70%",
    backgroundColor: "rgba(255,255,255,0.1)",
    borderColor: "#818cf8",
    borderWidth: 1.2,
    borderRadius: 14,
    paddingVertical: 12,
    textAlign: "center",
    fontSize: 22,
    color: "#fff",
    letterSpacing: 8,
  },
  card: {
    width: "90%",
    backgroundColor: "rgba(255,255,255,0.06)",
    borderRadius: 14,
    padding: 14,
    marginTop: 16,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
  },
  qTitle: { color: "#c7d2fe", fontWeight: "800", marginBottom: 6 },
  qText: { color: "#fff" },
  changeQBtn: {
    alignSelf: "flex-start",
    marginTop: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: "#312e81"
  },
  changeQText: { color: "#c7d2fe", fontWeight: "700" },
  answerInput: {
    marginTop: 10,
    backgroundColor: "rgba(255,255,255,0.1)",
    color: "#fff",
    borderRadius: 10,
    padding: 10,
  },
  btn: {
    marginTop: 20,
    backgroundColor: "#a78bfa",
    paddingVertical: 14,
    paddingHorizontal: 34,
    borderRadius: 30,
    shadowColor: "#a78bfa",
    shadowOpacity: 0.6,
    shadowRadius: 12,
  },
  btnText: { color: "#0b1020", fontSize: 16, fontWeight: "800" },
});
