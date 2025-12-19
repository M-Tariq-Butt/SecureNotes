// app/index.tsx
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import * as SecureStore from "expo-secure-store";
import React, { useEffect, useRef, useState } from "react";
import { ActivityIndicator, Animated, StatusBar, StyleSheet, Text, TouchableOpacity } from "react-native";

export default function WelcomeScreen() {
  const [hasPin, setHasPin] = useState<boolean | null>(null);
  const slide = useRef(new Animated.Value(-140)).current;
  const fade = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(slide, { toValue: 0, duration: 900, useNativeDriver: true }),
      Animated.timing(fade, { toValue: 1, duration: 900, useNativeDriver: true }),
    ]).start();
    (async () => {
      const real = await SecureStore.getItemAsync("REAL_PIN");
      setHasPin(!!real);
    })();
  }, []);

  const goNext = () => {
    if (hasPin === null) return;
    if (hasPin) router.push("/pin");
    else router.push("/createPin");
  };

  return (
    <LinearGradient colors={["#0f172a", "#1e3a8a", "#2563eb"]} style={styles.container}>
      <StatusBar barStyle="light-content" />
      <Animated.Text style={[styles.title, { opacity: fade, transform: [{ translateX: slide }] }]}>
        Welcome to{"\n"}SecureNotes 🔐
      </Animated.Text>
      <Animated.Text style={[styles.subtitle, { opacity: fade }]}>
        Keep your thoughts private — beautifully.
      </Animated.Text>

      {hasPin === null ? (
        <ActivityIndicator size="large" color="#fff" style={{ marginTop: 40 }} />
      ) : (
        <TouchableOpacity style={styles.button} activeOpacity={0.85} onPress={goNext}>
          <Text style={styles.buttonText}>{hasPin ? "Enter App" : "Create Your PIN"}</Text>
        </TouchableOpacity>
      )}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24 },
  title: {
    color: "#fff", fontSize: 40, fontWeight: "900", textAlign: "center",
    textShadowColor: "rgba(0,0,0,0.35)", textShadowOffset: { width: 2, height: 3 }, textShadowRadius: 8,
  },
  subtitle: { color: "#dbeafe", fontSize: 16, marginTop: 10, marginBottom: 40, textAlign: "center" },
  button: {
    backgroundColor: "rgba(255,255,255,0.95)", paddingVertical: 14, paddingHorizontal: 42, borderRadius: 30,
    shadowColor: "#000", shadowOpacity: 0.25, shadowOffset: { width: 0, height: 6 }, shadowRadius: 8,
  },
  buttonText: { color: "#1e3a8a", fontSize: 18, fontWeight: "800", letterSpacing: 0.5 },
});
