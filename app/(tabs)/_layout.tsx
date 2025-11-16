import { Tabs } from 'expo-router';
import { useColorScheme } from 'react-native';
import i18n from '../../src/utils/i18n';

export default function TabsLayout() {
  const colorScheme = useColorScheme();
  const isDark = Boolean(colorScheme === 'dark');

  const tabBarInactiveTintColor = isDark ? '#999' : '#666';
  const backgroundColor = isDark ? '#1a1a1a' : '#fff';
  const borderTopColor = isDark ? '#333' : '#e0e0e0';
  const headerTintColor = isDark ? '#fff' : '#000';

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: '#FF6B6B',
        tabBarInactiveTintColor,
        tabBarStyle: {
          backgroundColor,
          borderTopColor,
        },
        headerStyle: {
          backgroundColor,
        },
        headerTintColor,
        headerShown: true,
      }}
    >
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
