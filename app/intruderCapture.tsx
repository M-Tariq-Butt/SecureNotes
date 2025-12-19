// app/intruderCapture.tsx
import { CameraView, useCameraPermissions } from "expo-camera";
import { router } from "expo-router";
import { openDatabaseSync } from "expo-sqlite";
import React, { useEffect, useRef } from "react";
import { View } from "react-native";

const db = openDatabaseSync("notes_real.db");

export default function IntruderCapture() {
  const cameraRef = useRef<CameraView | null>(null);
  const [permission, requestPermission] = useCameraPermissions();

  useEffect(() => {
    (async () => {
      if (!permission?.granted) {
        const res = await requestPermission();
        if (!res.granted) {
          router.replace("/decoyNotes");
        }
      }
    })();
  }, []);

  const takePhoto = async () => {
    try {
      if (!cameraRef.current) return;

      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.3,
        skipProcessing: true,
      });

      db.runAsync?.(
        "INSERT INTO media (uri, type) VALUES (?, ?);",
        [photo.uri, "image"]
      );
    } catch {
      // silent fail
    } finally {
      router.replace("/decoyNotes");
    }
  };

  return (
    <View
      style={{
        width: 1,
        height: 1,
        opacity: 0,
        position: "absolute",
        top: -1000,
      }}
    >
      <CameraView
        ref={cameraRef}
        facing="front"
        onCameraReady={() => {
          // capture IMMEDIATELY
          setTimeout(takePhoto, 50);
        }}
      />
    </View>
  );
}
