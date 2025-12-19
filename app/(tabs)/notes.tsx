// app/(tabs)/notes.tsx
import { clearDecoyData } from "@/utils/db";
import { decrypt, encrypt } from "@/utils/encryption";
import { pickImage, pickVideo } from "@/utils/mediaPicker";
import { Feather } from "@expo/vector-icons";
import { Video } from "expo-av";
import { LinearGradient } from "expo-linear-gradient";
import * as SecureStore from "expo-secure-store";
import { openDatabaseSync } from "expo-sqlite";
import React, { useEffect, useRef, useState } from "react";
import {
  Alert,
  Animated,
  FlatList, Image, KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";
import Toast from "react-native-root-toast";
import { SafeAreaView } from "react-native-safe-area-context";

const db = openDatabaseSync("notes_real.db");

export default function NotesScreen() {
  const [notes, setNotes] = useState<any[]>([]);
  const [media, setMedia] = useState<any[]>([]);
  const [preview, setPreview] = useState<any>(null);

  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [editId, setEditId] = useState<number | null>(null);

  const [showModal, setShowModal] = useState(false); // ✅ DECOY SETTINGS
  const [showHelp, setShowHelp] = useState(false); // ✅ HELP MODAL

  const [newDecoy, setNewDecoy] = useState("");
  const [confirmDecoy, setConfirmDecoy] = useState("");

  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    db.execAsync?.(
      "CREATE TABLE IF NOT EXISTS notes (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT, body TEXT);"
    );
    db.execAsync?.(
      "CREATE TABLE IF NOT EXISTS media (id INTEGER PRIMARY KEY AUTOINCREMENT, uri TEXT, type TEXT);"
    );
    loadNotes();
    loadMedia();

    Animated.timing(fadeAnim, { toValue: 1, duration: 800, useNativeDriver: true }).start();
  }, []);

  const loadNotes = () => {
    db.getAllAsync?.("SELECT * FROM notes ORDER BY id DESC;").then((rows) =>
      setNotes(
        (rows || []).map((note: any) => ({
          ...note,
          title: decrypt(note.title),
          body: decrypt(note.body),
        }))
      )
    );
  };

  const loadMedia = () => {
    db.getAllAsync?.("SELECT * FROM media ORDER BY id DESC;").then((rows) => {
      const safe = (rows || []).filter((m: any) => m?.uri && m?.type);
      setMedia(safe);
    });
  };

  const addOrUpdateNote = () => {
    if (!title.trim() && !body.trim()) return;

    const encTitle = encrypt(title);
    const encBody = encrypt(body);

    if (editId) {
      db.runAsync?.("UPDATE notes SET title=?, body=? WHERE id=?", [
        encTitle,
        encBody,
        editId,
      ]);
      Toast.show("Note updated ✏️", { duration: 800 });
      setEditId(null);
    } else {
      db.runAsync?.("INSERT INTO notes (title, body) VALUES (?, ?);", [
        encTitle,
        encBody,
      ]);
      Toast.show("Note added ✅", { duration: 800 });
    }

    setTitle("");
    setBody("");
    loadNotes();
  };

  const addMedia = async (type: "image" | "video") => {
    const file = type === "image" ? await pickImage() : await pickVideo();
    if (!file?.uri) return;

    db.runAsync?.("INSERT INTO media (uri, type) VALUES (?, ?);", [
      file.uri,
      file.type,
    ]);
    loadMedia();
    Toast.show("Media added ✅", { duration: 800 });
  };

  const deleteMedia = (id: number) => {
    Alert.alert("Delete Media?", "Are you sure?", [
      { text: "Cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => {
          db.runAsync?.("DELETE FROM media WHERE id=?", [id]);
          loadMedia();
          Toast.show("Media deleted 🗑️", { duration: 800 });
        },
      },
    ]);
  };

  // ✅ ✅ ✅ RESTORED DECOY SETTINGS LOGIC
  const saveDecoy = async () => {
    if (newDecoy.length < 4 || confirmDecoy.length < 4) {
      Alert.alert("PIN must be 4 digits.");
      return;
    }
    if (newDecoy !== confirmDecoy) {
      Alert.alert("Not matched");
      return;
    }

    await SecureStore.setItemAsync("DECOY_PIN", newDecoy);
    Toast.show("Settings updated ✅", { duration: 1000 });
    setNewDecoy("");
    setConfirmDecoy("");
    setShowModal(false);
  };

  const resetDecoy = async () => {
    Alert.alert("Reset Decoy?", "Delete decoy PIN and decoy notes?", [
      { text: "Cancel" },
      {
        text: "Yes",
        style: "destructive",
        onPress: async () => {
          await clearDecoyData();
          Toast.show("Decoy reset complete", { duration: 1000 });
          setShowModal(false);
        },
      },
    ]);
  };

  return (
    <LinearGradient colors={["#0f172a", "#1e3a8a", "#2563eb"]} style={{ flex: 1 }}>
      <SafeAreaView style={{ flex: 1 }}>
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }}>
          <Animated.View style={{ flex: 1, opacity: fadeAnim, padding: 16 }}>

            {/* ✅ ✅ ✅ HEADER — FULLY RESTORED */}
            <View style={styles.headerRow}>
              <Text
                style={styles.header}
                onLongPress={() => setShowModal(true)}
              >
                My Notes 📝
              </Text>

              <TouchableOpacity onPress={() => setShowHelp(true)}>
                <Feather name="help-circle" size={24} color="#bfdbfe" />
              </TouchableOpacity>
            </View>

            {/* ✅ ✅ ✅ MEDIA STRIP */}
            <FlatList
              data={media}
              horizontal
              keyExtractor={(i) => i.id.toString()}
              showsHorizontalScrollIndicator={false}
              renderItem={({ item }) =>
                item?.uri ? (
                  <TouchableOpacity
                    onPress={() => setPreview(item)}
                    onLongPress={() => deleteMedia(item.id)}
                  >
                    {item.type === "image" ? (
                      <Image source={{ uri: item.uri }} style={styles.thumb} />
                    ) : (
                      <Video
                        source={{ uri: item.uri }}
                        style={styles.thumb}
                        shouldPlay={false}
                      />
                    )}
                  </TouchableOpacity>
                ) : null
              }
            />

            {/* ✅ ✅ ✅ NOTES LIST */}
            <FlatList
              data={notes}
              keyExtractor={(item) => item.id.toString()}
              renderItem={({ item }) => (
                <TouchableOpacity
                  onPress={() => {
                    setEditId(item.id);
                    setTitle(item.title);
                    setBody(item.body);
                  }}
                  style={styles.noteCard}
                >
                  <Text style={styles.noteTitle}>{item.title}</Text>
                  <Text style={styles.noteBody}>{item.body}</Text>
                </TouchableOpacity>
              )}
            />

            {/* ✅ ✅ ✅ INPUT */}
            <TextInput
              placeholder="Title"
              style={styles.input}
              value={title}
              onChangeText={setTitle}
              placeholderTextColor="#94a3b8"
            />
            <TextInput
              placeholder="Note..."
              style={[styles.input, { height: 80 }]}
              value={body}
              onChangeText={setBody}
              multiline
              placeholderTextColor="#94a3b8"
            />

            <View style={{ flexDirection: "row", marginTop: 10 }}>
              <TouchableOpacity style={styles.addBtn} onPress={addOrUpdateNote}>
                <Text style={{ fontWeight: "800" }}>Save</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.mediaBtn} onPress={() => addMedia("image")}>
                <Feather name="image" size={20} />
              </TouchableOpacity>

              <TouchableOpacity style={styles.mediaBtn} onPress={() => addMedia("video")}>
                <Feather name="video" size={20} />
              </TouchableOpacity>
            </View>

            {/* ✅ ✅ ✅ FULLSCREEN PREVIEW (IMAGE + VIDEO PLAYBACK FIXED) */}
            <Modal visible={!!preview} transparent>
              <TouchableOpacity style={styles.previewWrap} onPress={() => setPreview(null)}>
                {preview?.type === "image" && (
                  <Image source={{ uri: preview.uri }} style={styles.fullMedia} />
                )}
                {preview?.type === "video" && (
                  <Video
                    source={{ uri: preview.uri }}
                    style={styles.fullMedia}
                    useNativeControls
                    shouldPlay
                    resizeMode="contain"
                  />
                )}
              </TouchableOpacity>
            </Modal>

            {/* ✅ ✅ ✅ HELP MODAL — RESTORED */}
            <Modal visible={showHelp} transparent animationType="fade">
              <View style={styles.helpOverlay}>
                <View style={styles.helpBox}>
                  <Text style={styles.helpTitle}>🧭 Help & Tips</Text>
                  <ScrollView>
                    <Text style={styles.helpText}>• Tap a note → Edit</Text>
                    <Text style={styles.helpText}>• Long press → Delete</Text>
                    <Text style={styles.helpText}>• Long press header → Decoy Settings</Text>
                    <Text style={styles.helpText}>• Image / Video supported</Text>
                    <Text style={styles.helpText}>• 3 wrong PINs → Decoy opens</Text>
                  </ScrollView>

                  <TouchableOpacity style={styles.closeHelpBtn} onPress={() => setShowHelp(false)}>
                    <Text style={{ color: "#0f172a", fontWeight: "900" }}>Got it</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </Modal>

            {/* ✅ ✅ ✅ DECOY SETTINGS MODAL — RESTORED */}
            <Modal visible={showModal} transparent animationType="slide">
              <View style={styles.modalContainer}>
                <View style={styles.modalBox}>
                  <Text style={styles.modalTitle}>Advanced Security 🔒</Text>

                  <TextInput
                    placeholder="New Decoy PIN"
                    keyboardType="number-pad"
                    secureTextEntry
                    style={styles.modalInput}
                    value={newDecoy}
                    onChangeText={(t) => setNewDecoy(t.replace(/[^0-9]/g, ""))}
                  />

                  <TextInput
                    placeholder="Confirm Decoy PIN"
                    keyboardType="number-pad"
                    secureTextEntry
                    style={styles.modalInput}
                    value={confirmDecoy}
                    onChangeText={(t) => setConfirmDecoy(t.replace(/[^0-9]/g, ""))}
                  />

                  <TouchableOpacity style={styles.saveBtn} onPress={saveDecoy}>
                    <Text style={styles.saveTxt}>Save Decoy PIN</Text>
                  </TouchableOpacity>

                  <TouchableOpacity onPress={resetDecoy}>
                    <Text style={[styles.resetTxt, { marginTop: 10 }]}>
                      Reset Decoy PIN + Notes
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity onPress={() => setShowModal(false)}>
                    <Text style={[styles.resetTxt, { marginTop: 10, opacity: 0.7 }]}>
                      Close
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </Modal>

          </Animated.View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  headerRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 10 },
  header: { fontSize: 26, fontWeight: "900", color: "#fff" },

  noteCard: {
    backgroundColor: "rgba(255,255,255,0.12)",
    borderRadius: 16,
    padding: 12,
    marginVertical: 6,
  },

  noteTitle: { color: "#fff", fontWeight: "800" },
  noteBody: { color: "#cbd5e1", marginTop: 4 },

  input: {
    backgroundColor: "rgba(255,255,255,0.12)",
    borderRadius: 14,
    padding: 12,
    color: "#fff",
    marginTop: 8,
  },

  addBtn: {
    backgroundColor: "#22d3ee",
    padding: 14,
    borderRadius: 30,
    flex: 1,
    alignItems: "center",
  },

  mediaBtn: {
    backgroundColor: "#a78bfa",
    padding: 14,
    borderRadius: 30,
    marginLeft: 8,
  },

  thumb: { width: 70, height: 70, borderRadius: 12, marginRight: 10 },

  previewWrap: { flex: 1, backgroundColor: "black", justifyContent: "center", alignItems: "center" },
  fullMedia: { width: "100%", height: "80%" },

  helpOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.7)", justifyContent: "center", alignItems: "center" },
  helpBox: { backgroundColor: "#e0f2fe", borderRadius: 20, padding: 20, width: "85%" },
  helpTitle: { fontSize: 20, fontWeight: "900", marginBottom: 10, textAlign: "center" },
  helpText: { fontSize: 15, marginVertical: 4 },

  closeHelpBtn: {
    marginTop: 16,
    backgroundColor: "#38bdf8",
    paddingVertical: 10,
    borderRadius: 20,
    alignItems: "center",
  },

  modalContainer: { flex: 1, backgroundColor: "rgba(0,0,0,0.6)", justifyContent: "center" },
  modalBox: { backgroundColor: "#111827", margin: 20, borderRadius: 20, padding: 20 },

  modalTitle: { color: "#fff", fontSize: 18, fontWeight: "900", marginBottom: 10 },

  modalInput: {
    backgroundColor: "rgba(255,255,255,0.1)",
    color: "#fff",
    borderRadius: 14,
    padding: 12,
    marginTop: 10,
  },

  saveBtn: { backgroundColor: "#a78bfa", marginTop: 14, padding: 14, borderRadius: 30 },
  saveTxt: { color: "#0b1020", fontWeight: "900", textAlign: "center" },

  resetTxt: { color: "#bfdbfe", textAlign: "center", textDecorationLine: "underline" },
});
