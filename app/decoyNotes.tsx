import { decrypt, encrypt } from "@/utils/encryption";
import { pickImage, pickVideo } from "@/utils/mediaPicker";
import { Feather } from "@expo/vector-icons";
import { Video } from "expo-av";
import { LinearGradient } from "expo-linear-gradient";
import { openDatabaseSync } from "expo-sqlite";
import React, { useEffect, useRef, useState } from "react";
import {
  Alert, Animated,
  FlatList, Image, KeyboardAvoidingView,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";
import Toast from "react-native-root-toast";
import { SafeAreaView } from "react-native-safe-area-context";

const db = openDatabaseSync("notes_decoy.db");

export default function DecoyNotes() {
  const [notes, setNotes] = useState<any[]>([]);
  const [media, setMedia] = useState<any[]>([]);
  const [preview, setPreview] = useState<any>(null);

  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");

  const fadeAnim = useRef(new Animated.Value(0)).current;

  const [editVisible, setEditVisible] = useState(false);
  const [editNote, setEditNote] = useState<any>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editBody, setEditBody] = useState("");

  useEffect(() => {
    db.execAsync?.(
      "CREATE TABLE IF NOT EXISTS notes (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT, body TEXT);"
    );
    db.execAsync?.(
      "CREATE TABLE IF NOT EXISTS media (id INTEGER PRIMARY KEY AUTOINCREMENT, uri TEXT, type TEXT);"
    );

    loadNotes();
    loadMedia();

    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
    }).start();
  }, []);

  // ✅ DECRYPT NOTES ON LOAD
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

  // ✅ MEDIA LOAD WITH SAFETY FILTER
  const loadMedia = () => {
    db.getAllAsync?.("SELECT * FROM media ORDER BY id DESC;").then((rows) => {
      const clean = (rows || []).filter((m: any) => m?.uri && m?.type);
      setMedia(clean);
    });
  };

  // ✅ ENCRYPT ON ADD
  const add = () => {
    if (!title.trim() && !body.trim()) return;

    const encTitle = encrypt(title);
    const encBody = encrypt(body);

    db.runAsync?.("INSERT INTO notes (title, body) VALUES (?, ?);", [
      encTitle,
      encBody,
    ]);

    setTitle("");
    setBody("");
    loadNotes();
    Toast.show("Note added ✅", { duration: 800 });
  };

  const del = (id: number) => {
    db.runAsync?.("DELETE FROM notes WHERE id=?;", [id]);
    loadNotes();
    Toast.show("Note deleted 🗑️", { duration: 800 });
  };

  const openEdit = (note: any) => {
    setEditNote(note);
    setEditTitle(note.title);
    setEditBody(note.body);
    setEditVisible(true);
  };

  // ✅ ENCRYPT ON EDIT SAVE
  const saveEdit = () => {
    if (!editNote) return;

    const encTitle = encrypt(editTitle);
    const encBody = encrypt(editBody);

    db.runAsync?.("UPDATE notes SET title=?, body=? WHERE id=?;", [
      encTitle,
      encBody,
      editNote.id,
    ]);

    setEditVisible(false);
    loadNotes();
    Toast.show("Note updated ✏️", { duration: 800 });
  };

  // ✅ ADD MEDIA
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

  // ✅ DELETE MEDIA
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

  return (
    <LinearGradient colors={["#0b1020", "#1f2937", "#334155"]} style={{ flex: 1 }}>
      <SafeAreaView style={{ flex: 1 }}>
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }}>
          <Animated.View style={{ flex: 1, opacity: fadeAnim, padding: 16 }}>

            <Text style={styles.header}>Decoy Notes 🕵️‍♂️</Text>

            {/* ✅ MEDIA STRIP */}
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
                      <Video source={{ uri: item.uri }} style={styles.thumb} />
                    )}
                  </TouchableOpacity>
                ) : null
              }
            />

            {/* ✅ NOTES LIST */}
            <FlatList
              data={notes}
              keyExtractor={(i) => i.id.toString()}
              ListHeaderComponent={
                <>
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
                    placeholderTextColor="#94a3b8"
                    multiline
                  />

                  <View style={{ flexDirection: "row", marginTop: 10 }}>
                    <TouchableOpacity style={styles.addBtn} onPress={add}>
                      <Feather name="plus-circle" size={20} color="#0b1020" />
                      <Text style={{ color: "#0b1020", fontWeight: "800", marginLeft: 6 }}>
                        Add
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.mediaBtn} onPress={() => addMedia("image")}>
                      <Feather name="image" size={20} />
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.mediaBtn} onPress={() => addMedia("video")}>
                      <Feather name="video" size={20} />
                    </TouchableOpacity>
                  </View>
                </>
              }
              renderItem={({ item }) => (
                <TouchableOpacity
                  onPress={() => openEdit(item)}
                  onLongPress={() => del(item.id)}
                  style={styles.card}
                >
                  <Text style={styles.t}>{item.title}</Text>
                  <Text style={styles.b}>{item.body}</Text>
                </TouchableOpacity>
              )}
            />

            {/* ✅ FULLSCREEN PREVIEW */}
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

            {/* ✅ EDIT MODAL */}
            <Modal visible={editVisible} transparent animationType="slide">
              <View style={styles.modalContainer}>
                <View style={styles.modalBox}>
                  <Text style={styles.modalTitle}>Edit Note ✏️</Text>

                  <TextInput
                    placeholder="Title"
                    value={editTitle}
                    onChangeText={setEditTitle}
                    style={styles.modalInput}
                    placeholderTextColor="#a5b4fc"
                  />

                  <TextInput
                    placeholder="Note..."
                    value={editBody}
                    onChangeText={setEditBody}
                    style={[styles.modalInput, { height: 80 }]}
                    placeholderTextColor="#a5b4fc"
                    multiline
                  />

                  <TouchableOpacity style={styles.saveBtn} onPress={saveEdit}>
                    <Text style={styles.saveTxt}>Save Changes</Text>
                  </TouchableOpacity>

                  <TouchableOpacity onPress={() => setEditVisible(false)}>
                    <Text style={[styles.resetTxt, { marginTop: 10, opacity: 0.7 }]}>
                      Cancel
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
  header: {
    color: "#fff",
    fontSize: 24,
    fontWeight: "900",
    textAlign: "center",
    marginBottom: 10,
  },

  card: {
    backgroundColor: "rgba(255,255,255,0.12)",
    padding: 12,
    borderRadius: 16,
    marginVertical: 6,
  },

  t: { color: "#f3f4f6", fontWeight: "800" },
  b: { color: "#cbd5e1", marginTop: 4 },

  input: {
    backgroundColor: "rgba(255,255,255,0.1)",
    borderRadius: 12,
    padding: 10,
    color: "#fff",
    marginTop: 8,
  },

  addBtn: {
    backgroundColor: "#22d3ee",
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    paddingVertical: 10,
    borderRadius: 20,
    flex: 1,
  },

  mediaBtn: {
    backgroundColor: "#a78bfa",
    padding: 12,
    borderRadius: 20,
    marginLeft: 8,
  },

  thumb: { width: 70, height: 70, borderRadius: 12, marginRight: 10 },

  previewWrap: { flex: 1, backgroundColor: "black", justifyContent: "center", alignItems: "center" },
  fullMedia: { width: "100%", height: "80%" },

  modalContainer: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "center",
    alignItems: "center",
  },

  modalBox: {
    width: "85%",
    backgroundColor: "#111827",
    padding: 20,
    borderRadius: 20,
  },

  modalTitle: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "900",
    marginBottom: 10,
    textAlign: "center",
  },

  modalInput: {
    backgroundColor: "rgba(255,255,255,0.1)",
    color: "#fff",
    borderRadius: 12,
    padding: 10,
    marginTop: 8,
    textAlign: "center",
  },

  saveBtn: {
    backgroundColor: "#a78bfa",
    paddingVertical: 12,
    borderRadius: 20,
    marginTop: 14,
    alignItems: "center",
  },

  saveTxt: { color: "#0b1020", fontWeight: "900" },

  resetTxt: {
    color: "#bfdbfe",
    textAlign: "center",
    textDecorationLine: "underline",
  },
});
