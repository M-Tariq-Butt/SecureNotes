// utils/lock.ts
import * as SecureStore from "expo-secure-store";
import { AppState, AppStateStatus } from "react-native";

const LOCK_FLAG_KEY = "APP_LOCKED_FLAG";

// Used later for gallery picking so it won't auto lock
let skipNextLock = false;

export function skipLockOnce() {
  skipNextLock = true;
}

export async function markUnlocked() {
  await SecureStore.setItemAsync(LOCK_FLAG_KEY, "0");
}

export async function markLocked() {
  await SecureStore.setItemAsync(LOCK_FLAG_KEY, "1");
}

export async function isLocked() {
  const v = await SecureStore.getItemAsync(LOCK_FLAG_KEY);
  return v === "1";
}

// Call this ONCE in root layout
export function setupAutoLock(onNeedLock: () => void) {
  let currentState = AppState.currentState;

  const sub = AppState.addEventListener("change", async (nextState: AppStateStatus) => {
    // App goes to background
    if (currentState === "active" && nextState.match(/inactive|background/)) {
      if (skipNextLock) {
        skipNextLock = false;
      } else {
        await markLocked();
      }
    }

    // App comes back
    if (currentState.match(/inactive|background/) && nextState === "active") {
      const locked = await isLocked();
      if (locked) onNeedLock();
    }

    currentState = nextState;
  });

  return () => sub.remove();
}
