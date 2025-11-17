import { useEffect, useState } from 'react';
import { View, ActivityIndicator, StyleSheet, Text, TouchableOpacity } from 'react-native';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useColorScheme } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { initDatabase } from './src/services/database';
import DashboardScreen from './src/screens/DashboardScreen';
import TrackingScreen from './src/screens/TrackingScreen';
import SearchScreen from './src/screens/SearchScreen';
import SettingsScreen from './src/screens/SettingsScreen';

const Tab = createBottomTabNavigator();

const CustomLightTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: '#FF6B6B',
    background: '#f5f5f5',
    card: '#fff',
    text: '#000',
    border: '#e0e0e0',
  },
};

const CustomDarkTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: '#FF6B6B',
    background: '#121212',
    card: '#1a1a1a',
    text: '#fff',
    border: '#333',
  },
};

export default function App() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState(null);

  const initialize = () => {
    setError(null);
    setIsReady(false);
    initDatabase()
      .then(() => setIsReady(true))
      .catch((err) => {
        console.error('Init error:', err);
        setError(err.message || 'Initialization failed');
      });
  };

  useEffect(() => {
    initialize();
  }, []);

  if (error) {
    return (
      <View style={[styles.loading, isDark && styles.loadingDark]}>
        <Text style={[styles.errorText, isDark && styles.errorTextDark]}>
          Fehler beim Laden: {error}
        </Text>
        <TouchableOpacity style={styles.retryButton} onPress={initialize}>
          <Text style={styles.retryButtonText}>Erneut versuchen</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!isReady) {
    return (
      <View style={[styles.loading, isDark && styles.loadingDark]}>
        <ActivityIndicator size="large" color="#FF6B6B" />
      </View>
    );
  }

  return (
    <NavigationContainer theme={colorScheme === 'dark' ? CustomDarkTheme : CustomLightTheme}>
      <Tab.Navigator
        screenOptions={{
          tabBarActiveTintColor: '#FF6B6B',
          tabBarInactiveTintColor: colorScheme === 'dark' ? '#999' : '#666',
        }}
      >
        <Tab.Screen 
          name="Dashboard" 
          component={DashboardScreen}
          options={{ 
            title: 'Dashboard',
            tabBarLabel: 'Dashboard',
            tabBarAccessibilityLabel: 'Dashboard Tab',
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="stats-chart" size={size} color={color} />
            ),
          }}
        />
        <Tab.Screen 
          name="Tracking" 
          component={TrackingScreen}
          options={{ 
            title: 'Artikel',
            tabBarLabel: 'Artikel',
            tabBarAccessibilityLabel: 'Artikel Tab',
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="list" size={size} color={color} />
            ),
          }}
        />
        <Tab.Screen 
          name="Search" 
          component={SearchScreen}
          options={{ 
            title: 'Suche',
            tabBarLabel: 'Suche',
            tabBarAccessibilityLabel: 'Suche Tab',
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="search" size={size} color={color} />
            ),
          }}
        />
        <Tab.Screen 
          name="Settings" 
          component={SettingsScreen}
          options={{ 
            title: 'Einstellungen',
            tabBarLabel: 'Einstellungen',
            tabBarAccessibilityLabel: 'Settings Tab',
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="settings" size={size} color={color} />
            ),
          }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  loadingDark: {
    backgroundColor: '#121212',
  },
  errorText: {
    fontSize: 16,
    color: '#ff4444',
    textAlign: 'center',
    marginHorizontal: 20,
    marginBottom: 20,
  },
  errorTextDark: {
    color: '#ff6666',
  },
  retryButton: {
    backgroundColor: '#FF6B6B',
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 10,
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
