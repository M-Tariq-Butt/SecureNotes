// FILE: app/(tabs)/index.tsx  (optional harmless placeholder)
import React from "react";
import { StyleSheet, Text, View } from "react-native";

export default function PlaceholderHome() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>SecureNotes</Text>
      <Text style={styles.subtitle}>Open the Notes tab below to get started.</Text>
    </View>
  );
}
const styles = StyleSheet.create({
  container:{ flex:1, alignItems:"center", justifyContent:"center", backgroundColor:"#0f172a" },
  title:{ color:"#fff", fontSize:28, fontWeight:"800" },
  subtitle:{ color:"#cbd5e1", marginTop:8 }
});
