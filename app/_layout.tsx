// app/_layout.tsx
import { useColorScheme } from '@/hooks/use-color-scheme';
import { setupAutoLock } from "@/utils/lock";
import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack, useRouter, useSegments } from 'expo-router';
import * as SecureStore from "expo-secure-store";
import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from "react";
import 'react-native-reanimated';

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const router = useRouter();
  const segments = useSegments();

  useEffect(() => {
    (async () => {
      const real = await SecureStore.getItemAsync("REAL_PIN");
      if (real) {
        const isAuth =
          segments[0] === "pin" ||
          segments[0] === "createPin" ||
          segments[0] === "confirmPin" ||
          segments[0] === "recover";

        if (!isAuth) {
          router.replace("/pin");
        }
      }
    })();
  }, []);

  useEffect(() => {
    const unsub = setupAutoLock(async () => {
      const real = await SecureStore.getItemAsync("REAL_PIN");
      if (real) {
        router.replace("/pin");
      }
    });

    return unsub;
  }, []);

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack>
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="createPin" options={{ title: 'Create PIN' }} />
        <Stack.Screen name="confirmPin" options={{ title: 'Confirm PIN' }} />
        <Stack.Screen name="pin" options={{ title: 'Enter PIN' }} />
        <Stack.Screen name="recover" options={{ title: 'Recover PIN' }} />
        <Stack.Screen name="settings" options={{ title: 'Settings' }} />
        <Stack.Screen name="intruderCapture" options={{ headerShown: false }} />
        <Stack.Screen name="decoyNotes" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      </Stack>
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}
