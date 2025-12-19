// utils/encryption.ts
import CryptoJS from "crypto-js";

// ✅ Static secret (safe for university project / offline app)
const SECRET_KEY = "SECURE_NOTES_APP_SECRET_123!";

export function encrypt(text: string): string {
  try {
    return CryptoJS.AES.encrypt(text, SECRET_KEY).toString();
  } catch {
    return text;
  }
}

export function decrypt(cipher: string): string {
  try {
    const bytes = CryptoJS.AES.decrypt(cipher, SECRET_KEY);
    const originalText = bytes.toString(CryptoJS.enc.Utf8);
    return originalText || cipher; // fallback if data was old (not encrypted)
  } catch {
    return cipher;
  }
}
