// utils/db.ts 
import * as SecureStore from "expo-secure-store";
import { openDatabaseSync } from "expo-sqlite";

// Open the correct database (real or decoy)
export const getDb = (isDecoy = false) =>
  openDatabaseSync(isDecoy ? "notes_decoy.db" : "notes_real.db");

// Create tables for both databases
export async function initTables() {
  const dbReal = getDb(false);
  const dbDecoy = getDb(true);

  // ✅ Existing notes table (unchanged)
  dbReal.execAsync?.(
    "CREATE TABLE IF NOT EXISTS notes (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT, body TEXT);"
  );
  dbDecoy.execAsync?.(
    "CREATE TABLE IF NOT EXISTS notes (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT, body TEXT);"
  );

  // ✅ NEW: Media tables for real vault
  dbReal.execAsync?.(
    "CREATE TABLE IF NOT EXISTS media (id INTEGER PRIMARY KEY AUTOINCREMENT, uri TEXT, type TEXT);"
  );

  // ✅ NEW: Media tables for decoy vault
  dbDecoy.execAsync?.(
    "CREATE TABLE IF NOT EXISTS media (id INTEGER PRIMARY KEY AUTOINCREMENT, uri TEXT, type TEXT);"
  );
}

// Clear only decoy data and decoy pin
export async function clearDecoyData() {
  const db = getDb(true);

  // ❗ Existing behavior (notes)
  db.execAsync?.("DELETE FROM notes;");

  // ✅ NEW: Clear decoy media also
  db.execAsync?.("DELETE FROM media;");

  // ❗ Existing behavior (PIN)
  await SecureStore.deleteItemAsync("DECOY_PIN");
}
