import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

export default function Decoy() {
  return (
    <LinearGradient colors={["#0b1020", "#1f2937", "#334155"]} style={styles.container}>
      <Text style={styles.title}>Decoy Vault 🕵️‍♂️</Text>
      <Text style={styles.subtitle}>Casual notes only. Nothing sensitive here.</Text>

      <View style={styles.fakeCard}>
        <Text style={styles.fakeTitle}>Shopping List</Text>
        <Text style={styles.fakeBody}>Milk, Eggs, Bread, Apples</Text>
      </View>

      <View style={styles.fakeCard}>
        <Text style={styles.fakeTitle}>Meeting Notes</Text>
        <Text style={styles.fakeBody}>Discuss Q3 roadmap. Assign tasks.</Text>
      </View>

      <TouchableOpacity style={styles.btn} onPress={() => router.replace("/pin")}>
        <Text style={styles.btnText}>Back to Lock</Text>
      </TouchableOpacity>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 22, paddingTop: 70 },
  title: { color: "#e5e7eb", fontSize: 24, fontWeight: "800" },
  subtitle: { color: "#93c5fd", marginTop: 6, marginBottom: 14 },
  fakeCard: {
    backgroundColor: "rgba(255,255,255,0.06)", padding: 14, borderRadius: 14,
    borderColor: "rgba(255,255,255,0.08)", borderWidth: 1, marginBottom: 10,
  },
  fakeTitle: { color: "#f3f4f6", fontWeight: "800", marginBottom: 6 },
  fakeBody: { color: "#cbd5e1" },
  btn: {
    marginTop: 14, backgroundColor: "#22d3ee", alignSelf: "center",
    paddingVertical: 12, paddingHorizontal: 30, borderRadius: 28,
  },
  btnText: { color: "#0b1020", fontWeight: "900" },
});
