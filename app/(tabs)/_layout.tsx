import { Tabs } from 'expo-router';
import { useColorScheme } from 'react-native';
import i18n from '../../src/utils/i18n';

export default function TabsLayout() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const tabBarInactiveTintColor = isDark ? '#999' : '#666';
  const backgroundColor = isDark ? '#1a1a1a' : '#fff';
  const borderTopColor = isDark ? '#333' : '#e0e0e0';
  const headerTintColor = isDark ? '#fff' : '#000';
  
  const dashboardTitle = String(i18n.t('dashboard.title'));
  const trackingTitle = String(i18n.t('tracking.title'));
  const settingsTitle = String(i18n.t('settings.title'));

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
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: dashboardTitle,
          tabBarLabel: dashboardTitle,
        }}
      />
      <Tabs.Screen
        name="tracking"
        options={{
          title: trackingTitle,
          tabBarLabel: trackingTitle,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: settingsTitle,
          tabBarLabel: settingsTitle,
        }}
      />
    </Tabs>
  );
}
