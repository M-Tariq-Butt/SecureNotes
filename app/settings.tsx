import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import * as SecureStore from "expo-secure-store";
import React, { useEffect, useState } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";

export default function SettingsScreen() {
  const [storedRealPin, setStoredRealPin] = useState<string | null>(null);
  const [storedQuestion, setStoredQuestion] = useState<string | null>(null);
  const [storedAnswer, setStoredAnswer] = useState<string | null>(null);

  const [currentReal, setCurrentReal] = useState("");
  const [newReal, setNewReal] = useState("");
  const [confirmReal, setConfirmReal] = useState("");

  const [pinCheck, setPinCheck] = useState("");
  const [verified, setVerified] = useState(false);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");

  useEffect(() => {
    (async () => {
      const real = await SecureStore.getItemAsync("REAL_PIN");
      const q = await SecureStore.getItemAsync("SECURITY_QUESTION");
      const a = await SecureStore.getItemAsync("SECURITY_ANSWER");
      setStoredRealPin(real ?? null);
      setStoredQuestion(q ?? null);
      setStoredAnswer(a ?? null);
    })();
  }, []);

  const saveRealPin = async () => {
    if (currentReal !== storedRealPin) {
      Alert.alert("Incorrect current PIN", "Please enter your existing Real PIN correctly.");
      return;
    }

    if (newReal.length < 4 || confirmReal.length < 4) {
      Alert.alert("PIN must be 4 digits long.");
      return;
    }
    if (newReal !== confirmReal) {
      Alert.alert("Not matched", "Both new Real PIN entries must match.");
      return;
    }

    await SecureStore.setItemAsync("REAL_PIN", newReal);
    setStoredRealPin(newReal);
    setCurrentReal("");
    setNewReal("");
    setConfirmReal("");
    Alert.alert("Success", "Your Real PIN has been updated.");
  };

  const verifyCurrentPin = () => {
    if (pinCheck === storedRealPin) {
      setVerified(true);
      Alert.alert("Verified", "You can now change your recovery question.");
    } else {
      Alert.alert("Incorrect PIN", "Please enter your correct current PIN.");
    }
  };

  const saveSecurityQA = async () => {
    if (!verified) {
      Alert.alert("Verify first", "Enter your current PIN before editing.");
      return;
    }
    if (!question.trim() || !answer.trim()) {
      Alert.alert("Please fill both question and answer.");
      return;
    }

    await SecureStore.setItemAsync("SECURITY_QUESTION", question.trim());
    await SecureStore.setItemAsync("SECURITY_ANSWER", answer.trim().toLowerCase());

    setStoredQuestion(question.trim());
    setStoredAnswer(answer.trim().toLowerCase());
    setQuestion("");
    setAnswer("");
    setPinCheck("");
    setVerified(false);
    Alert.alert("Success", "Your recovery question has been saved.");
  };

  return (
    <LinearGradient colors={["#020617", "#0b1020", "#1e3a8a"]} style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.heading}>Settings ⚙️</Text>

        {/* Change Real PIN Section */}
        <View style={styles.card}>
          <Text style={styles.title}>Change Real PIN</Text>
          <Text style={styles.helper}>
            Current: {storedRealPin ? "••••" : "Not set"}
          </Text>

          <TextInput
            style={styles.input}
            value={currentReal}
            onChangeText={(t) => setCurrentReal(t.replace(/[^0-9]/g, ""))}
            placeholder="Enter Current 4-digit PIN"
            keyboardType="number-pad"
            secureTextEntry
            placeholderTextColor="#94a3b8"
          />

          <TextInput
            style={styles.input}
            value={newReal}
            onChangeText={(t) => setNewReal(t.replace(/[^0-9]/g, ""))}
            placeholder="Enter New 4-digit PIN"
            keyboardType="number-pad"
            secureTextEntry
            placeholderTextColor="#94a3b8"
          />

          <TextInput
            style={styles.input}
            value={confirmReal}
            onChangeText={(t) => setConfirmReal(t.replace(/[^0-9]/g, ""))}
            placeholder="Confirm New PIN"
            keyboardType="number-pad"
            secureTextEntry
            placeholderTextColor="#94a3b8"
          />

          <TouchableOpacity style={styles.btn} onPress={saveRealPin}>
            <Text style={styles.btnText}>Save Real PIN</Text>
          </TouchableOpacity>
        </View>

        {/* Security Question Section */}
        <View style={styles.card}>
          <Text style={styles.title}>Add / Change Security Question</Text>
          <Text style={styles.helper}>
            Current: {storedQuestion ? storedQuestion : "Not set"}
          </Text>

          {!verified && (
            <>
              <TextInput
                style={styles.input}
                value={pinCheck}
                onChangeText={(t) => setPinCheck(t.replace(/[^0-9]/g, ""))}
                placeholder="Enter your current 4-digit PIN to unlock"
                keyboardType="number-pad"
                secureTextEntry
                placeholderTextColor="#94a3b8"
              />
              <TouchableOpacity
                style={[styles.btn, { backgroundColor: "#22d3ee" }]}
                onPress={verifyCurrentPin}
              >
                <Text style={[styles.btnText, { color: "#0b1020" }]}>Verify PIN</Text>
              </TouchableOpacity>
            </>
          )}

          {verified && (
            <>
              <TextInput
                style={styles.input}
                value={question}
                onChangeText={setQuestion}
                placeholder="Type your question"
                placeholderTextColor="#94a3b8"
              />
              <TextInput
                style={styles.input}
                value={answer}
                onChangeText={setAnswer}
                placeholder="Type your answer"
                placeholderTextColor="#94a3b8"
              />
              <TouchableOpacity
                style={[styles.btn, { backgroundColor: "#a78bfa" }]}
                onPress={saveSecurityQA}
              >
                <Text style={[styles.btnText, { color: "#0b1020" }]}>Save Question</Text>
              </TouchableOpacity>
            </>
          )}

          <TouchableOpacity
            style={{ marginTop: 14 }}
            onPress={() => router.back()}
          >
            <Text
              style={{
                color: "#bfdbfe",
                textAlign: "center",
                textDecorationLine: "underline",
              }}
            >
              Back
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { padding: 18 },
  heading: {
    color: "#e5e7eb",
    fontSize: 22,
    fontWeight: "800",
    marginBottom: 12,
    textAlign: "center",
  },
  card: {
    backgroundColor: "rgba(255,255,255,0.06)",
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
  },
  title: { color: "#fff", fontSize: 18, fontWeight: "700" },
  helper: { color: "#93c5fd", marginBottom: 8, marginTop: 4 },
  input: {
    backgroundColor: "rgba(255,255,255,0.08)",
    borderColor: "#60a5fa",
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    color: "#fff",
    marginTop: 8,
    fontSize: 16,
    letterSpacing: 1,
  },
  btn: {
    marginTop: 14,
    backgroundColor: "#a78bfa",
    paddingVertical: 12,
    borderRadius: 28,
    shadowColor: "#a78bfa",
    shadowOpacity: 0.5,
    shadowRadius: 10,
    alignItems: "center",
  },
  btnText: { color: "#0b1020", fontWeight: "900" },
});
