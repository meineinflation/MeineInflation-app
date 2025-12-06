import 'react-native-reanimated';
import { useEffect, useState } from 'react';
import { View, ActivityIndicator, StyleSheet, Text, TouchableOpacity } from 'react-native';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { SystemBars } from 'react-native-edge-to-edge';
import { Ionicons } from '@expo/vector-icons';
import * as SplashScreen from 'expo-splash-screen';
import * as Updates from 'expo-updates';
import { initDatabase } from './src/services/database';
import { ThemeProvider, useTheme } from './src/contexts/ThemeContext';
import { initializePurchases } from './src/services/premiumService';
import DashboardScreen from './src/screens/DashboardScreen';
import TrackingScreen from './src/screens/TrackingScreen';
import CategoryDetailScreen from './src/screens/CategoryDetailScreen';
import StatisticsScreen from './src/screens/StatisticsScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import ManageCategoriesScreen from './src/screens/ManageCategoriesScreen';
import DataManagementScreen from './src/screens/DataManagementScreen';
import DataSourcesScreen from './src/screens/DataSourcesScreen';
import AboutScreen from './src/screens/AboutScreen';
import HelpScreen from './src/screens/HelpScreen';
import PremiumScreen from './src/screens/PremiumScreen';
import ReceiptScannerScreen from './src/screens/ReceiptScannerScreen';
import ReceiptReviewScreen from './src/screens/ReceiptReviewScreen';

SplashScreen.preventAutoHideAsync();

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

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

function AppContent() {
  const { isDark, isLoading: themeLoading } = useTheme();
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
    const prepare = async () => {
      const startTime = Date.now();
      const minDuration = 2000;

      try {
        await initDatabase();
        
        // Initialize RevenueCat
        await initializePurchases();
        
        // Check for OTA updates in production
        if (!__DEV__) {
          try {
            console.log('[Updates] Checking for updates...');
            console.log('[Updates] Channel:', Updates.channel);
            console.log('[Updates] Runtime Version:', Updates.runtimeVersion);
            console.log('[Updates] Current Update ID:', Updates.updateId);
            
            const update = await Updates.checkForUpdateAsync();
            console.log('[Updates] Check result:', JSON.stringify(update));
            
            if (update.isAvailable) {
              console.log('[Updates] New update available, downloading...');
              await Updates.fetchUpdateAsync();
              console.log('[Updates] Update downloaded, reloading app...');
              await Updates.reloadAsync();
            } else {
              console.log('[Updates] No update available (already on latest)');
            }
          } catch (updateError) {
            console.log('[Updates] Update check failed:', updateError.message);
            console.log('[Updates] Error details:', JSON.stringify(updateError));
          }
        }
        
        const elapsed = Date.now() - startTime;
        const remaining = Math.max(0, minDuration - elapsed);
        
        if (remaining > 0) {
          await new Promise(resolve => setTimeout(resolve, remaining));
        }
        
        setIsReady(true);
      } catch (err) {
        console.error('Init error:', err);
        setError(err.message || 'Initialization failed');
      } finally {
        await SplashScreen.hideAsync();
      }
    };

    prepare();
  }, []);

  if (themeLoading || !isReady) {
    return (
      <View style={[styles.loading, isDark && styles.loadingDark]}>
        <ActivityIndicator size="large" color="#FF6B6B" />
      </View>
    );
  }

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

  // Stack Navigator for Dashboard
  function DashboardStack() {
    return (
      <Stack.Navigator
        screenOptions={{
          headerBackButtonDisplayMode: 'minimal',
          headerTitleStyle: {
            fontSize: 26,
            fontWeight: '600',
          },
        }}
      >
        <Stack.Screen 
          name="DashboardMain" 
          component={DashboardScreen}
          options={{ 
            title: 'Dashboard',
            headerShown: false,
          }}
        />
        <Stack.Screen 
          name="CategoryDetail" 
          component={CategoryDetailScreen}
          options={({ route }) => ({ 
            title: route.params?.category?.name || 'Kategorie',
            headerShown: true,
          })}
        />
        <Stack.Screen 
          name="Premium" 
          component={PremiumScreen}
          options={{ 
            title: 'Premium',
            headerShown: true,
          }}
        />
      </Stack.Navigator>
    );
  }

  // Stack Navigator for Ausgaben
  function AusgabenStack() {
    return (
      <Stack.Navigator
        screenOptions={{
          headerBackButtonDisplayMode: 'minimal',
          headerTitleStyle: {
            fontSize: 26,
            fontWeight: '600',
          },
        }}
      >
        <Stack.Screen 
          name="Categories" 
          component={TrackingScreen}
          options={{ 
            title: 'Ausgaben',
            headerShown: true,
          }}
        />
        <Stack.Screen 
          name="CategoryDetail" 
          component={CategoryDetailScreen}
          options={({ route }) => ({ 
            title: route.params?.category?.name || 'Kategorie',
            headerShown: true,
          })}
        />
        <Stack.Screen 
          name="Premium" 
          component={PremiumScreen}
          options={{ 
            title: 'Premium',
            headerShown: true,
          }}
        />
        <Stack.Screen 
          name="ReceiptScanner" 
          component={ReceiptScannerScreen}
          options={{ 
            title: 'Beleg scannen',
            headerShown: false,
          }}
        />
        <Stack.Screen 
          name="ReceiptReview" 
          component={ReceiptReviewScreen}
          options={{ 
            title: 'Beleg prüfen',
            headerShown: true,
          }}
        />
      </Stack.Navigator>
    );
  }

  // Stack Navigator for Statistics
  function StatisticsStack() {
    return (
      <Stack.Navigator
        screenOptions={{
          headerBackButtonDisplayMode: 'minimal',
          headerTitleStyle: {
            fontSize: 26,
            fontWeight: '600',
          },
        }}
      >
        <Stack.Screen 
          name="StatisticsMain" 
          component={StatisticsScreen}
          options={{ 
            title: 'Statistik',
            headerShown: true,
          }}
        />
        <Stack.Screen 
          name="CategoryDetail" 
          component={CategoryDetailScreen}
          options={({ route }) => ({ 
            title: route.params?.category?.name || 'Kategorie',
            headerShown: true,
          })}
        />
        <Stack.Screen 
          name="Premium" 
          component={PremiumScreen}
          options={{ 
            title: 'Premium',
            headerShown: true,
          }}
        />
      </Stack.Navigator>
    );
  }

  // Stack Navigator for Settings
  function SettingsStack() {
    return (
      <Stack.Navigator
        screenOptions={{
          headerBackButtonDisplayMode: 'minimal',
          headerTitleStyle: {
            fontSize: 26,
            fontWeight: '600',
          },
        }}
      >
        <Stack.Screen 
          name="SettingsMain" 
          component={SettingsScreen}
          options={{ 
            title: 'Einstellungen',
            headerShown: true,
          }}
        />
        <Stack.Screen 
          name="ManageCategories" 
          component={ManageCategoriesScreen}
          options={{ 
            title: 'Kategorien verwalten',
            headerShown: true,
          }}
        />
        <Stack.Screen 
          name="DataManagement" 
          component={DataManagementScreen}
          options={{ 
            title: 'Daten-Management',
            headerShown: true,
          }}
        />
        <Stack.Screen 
          name="DataSources" 
          component={DataSourcesScreen}
          options={{ 
            title: 'Datenquellen',
            headerShown: true,
          }}
        />
        <Stack.Screen 
          name="About" 
          component={AboutScreen}
          options={{ 
            title: 'Über die App',
            headerShown: true,
          }}
        />
        <Stack.Screen 
          name="Help" 
          component={HelpScreen}
          options={{ 
            title: 'Hilfe',
            headerShown: true,
          }}
        />
        <Stack.Screen 
          name="Premium" 
          component={PremiumScreen}
          options={{ 
            title: 'Premium',
            headerShown: true,
          }}
        />
      </Stack.Navigator>
    );
  }

  return (
    <SafeAreaProvider>
      <SystemBars style={isDark ? 'light' : 'dark'} />
      <NavigationContainer theme={isDark ? CustomDarkTheme : CustomLightTheme}>
        <Tab.Navigator
          screenOptions={{
            tabBarActiveTintColor: '#FF6B6B',
            tabBarInactiveTintColor: isDark ? '#999' : '#666',
          }}
        >
        <Tab.Screen 
          name="Dashboard" 
          component={DashboardStack}
          options={{ 
            title: 'Dashboard',
            tabBarLabel: 'Dashboard',
            tabBarAccessibilityLabel: 'Dashboard Tab',
            headerShown: false,
            tabBarIcon: ({ color, size}) => (
              <Ionicons name="stats-chart" size={size} color={color} />
            ),
          }}
          listeners={({ navigation }) => ({
            tabPress: (e) => {
              navigation.navigate('Dashboard', { screen: 'DashboardMain' });
            },
          })}
        />
        <Tab.Screen 
          name="Ausgaben" 
          component={AusgabenStack}
          options={{ 
            title: 'Ausgaben',
            tabBarLabel: 'Ausgaben',
            tabBarAccessibilityLabel: 'Ausgaben Tab',
            headerShown: false,
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="wallet" size={size} color={color} />
            ),
          }}
          listeners={({ navigation }) => ({
            tabPress: (e) => {
              // Reset stack to root when tab is pressed
              navigation.navigate('Ausgaben', { screen: 'Categories' });
            },
          })}
        />
        <Tab.Screen 
          name="Statistics" 
          component={StatisticsStack}
          options={{ 
            title: 'Statistik',
            tabBarLabel: 'Statistik',
            tabBarAccessibilityLabel: 'Statistik Tab',
            headerShown: false,
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="bar-chart-outline" size={size} color={color} />
            ),
          }}
        />
        <Tab.Screen 
          name="Settings" 
          component={SettingsStack}
          options={{ 
            title: 'Einstellungen',
            tabBarLabel: 'Einstellungen',
            tabBarAccessibilityLabel: 'Settings Tab',
            headerShown: false,
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="settings" size={size} color={color} />
            ),
          }}
        />
      </Tab.Navigator>
    </NavigationContainer>
    </SafeAreaProvider>
  );
}

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider>
        <AppContent />
      </ThemeProvider>
    </GestureHandlerRootView>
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
