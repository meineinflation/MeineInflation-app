import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { initDatabase } from '../src/services/database';

export default function RootLayout() {
  useEffect(() => {
    initDatabase().catch(console.error);
  }, []);

  return (
    <Stack>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
    </Stack>
  );
}
