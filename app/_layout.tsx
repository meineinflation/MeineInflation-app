import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { useColorScheme } from 'react-native';
import { initDatabase } from '../src/services/database';

export default function RootLayout() {
  const colorScheme = useColorScheme();

  useEffect(() => {
    initDatabase().catch(console.error);
  }, []);

  return (
    <Stack screenOptions={{
      headerStyle: {
        backgroundColor: colorScheme === 'dark' ? '#1a1a1a' : '#fff',
      },
      headerTintColor: colorScheme === 'dark' ? '#fff' : '#000',
    }}>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
    </Stack>
  );
}
