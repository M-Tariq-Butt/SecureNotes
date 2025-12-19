// utils/mediaPicker.ts
import { skipLockOnce } from "@/utils/lock";
import * as ImagePicker from "expo-image-picker";

// ✅ Ask permission
export async function requestMediaPermission() {
  const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (status !== "granted") {
    alert("Media permission is required to select images and videos.");
    return false;
  }
  return true;
}

// ✅ Pick Image
export async function pickImage() {
  skipLockOnce(); // ✅ Prevent auto-lock when opening gallery

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.Images,
    allowsEditing: false,
    quality: 1,
  });

  if (!result.canceled) {
    return {
      uri: result.assets[0].uri,
      type: "image",
    };
  }

  return null;
}

// ✅ Pick Video
export async function pickVideo() {
  skipLockOnce(); // ✅ Prevent auto-lock when opening gallery

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.Videos,
    allowsEditing: false,
    quality: 1,
  });

  if (!result.canceled) {
    return {
      uri: result.assets[0].uri,
      type: "video",
    };
  }

  return null;
}
