import { useMemo } from 'react';
import { Tabs } from 'expo-router';
import { useColorScheme } from 'react-native';
import i18n from '../../src/utils/i18n';

export default function TabsLayout() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const screenOptions = useMemo(() => ({
    tabBarActiveTintColor: '#FF6B6B',
    tabBarInactiveTintColor: isDark ? '#999' : '#666',
    tabBarStyle: {
      backgroundColor: isDark ? '#1a1a1a' : '#fff',
      borderTopColor: isDark ? '#333' : '#e0e0e0',
    },
    headerStyle: {
      backgroundColor: isDark ? '#1a1a1a' : '#fff',
    },
    headerTintColor: isDark ? '#fff' : '#000',
  }), [isDark]);

  return (
    <Tabs screenOptions={screenOptions}>
      <Tabs.Screen
        name="index"
        options={{
          title: i18n.t('dashboard.title'),
          tabBarLabel: i18n.t('dashboard.title'),
        }}
      />
      <Tabs.Screen
        name="tracking"
        options={{
          title: i18n.t('tracking.title'),
          tabBarLabel: i18n.t('tracking.title'),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: i18n.t('settings.title'),
          tabBarLabel: i18n.t('settings.title'),
        }}
      />
    </Tabs>
  );
}
