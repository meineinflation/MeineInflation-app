import { useState, useCallback, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, useColorScheme, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { getProducts, addProduct, getSettings } from '../services/database';
import { onProductsRefresh } from '../services/eventBus';
import { CATEGORIES, DEFAULT_PRODUCTS_AT, DEFAULT_PRODUCTS_DE } from '../types';
import i18n from '../utils/i18n';

export default function TrackingScreen({ navigation, route }) {
  const [productCounts, setProductCounts] = useState({});
  const [settings, setSettings] = useState(null);
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const loadData = async () => {
    try {
      const [prods, userSettings] = await Promise.all([getProducts(), getSettings()]);
      setSettings(userSettings);
      
      // Count products per category
      const counts = {};
      CATEGORIES.forEach(cat => {
        counts[cat.id] = prods.filter(p => p.category === cat.id).length;
      });
      setProductCounts(counts);
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  const loadExampleExpenses = async () => {
    try {
      const settings = await getSettings();
      const country = settings?.country || 'AT';
      const defaultProducts = country === 'DE' ? DEFAULT_PRODUCTS_DE : DEFAULT_PRODUCTS_AT;
      
      const now = new Date().toISOString();
      
      for (const template of defaultProducts) {
        // Build complete Product object with all required fields
        const product = {
          id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
          name: template.name,
          category: template.category,
          unit: template.unit,
          startPrice: template.startPrice,
          currentPrice: template.startPrice, // Initial price = start price
          weight: template.weight,
          history: [{
            date: now,
            price: template.startPrice
          }],
          createdAt: now,
          updatedAt: now,
          barcode: template.barcode || null
        };
        await addProduct(product);
      }
      
      await loadData();
      Alert.alert('Fertig!', `${defaultProducts.length} Beispiel-Ausgaben wurden hinzugefügt.`);
    } catch (error) {
      console.error('Error loading examples:', error);
      Alert.alert('Fehler', 'Beispiel-Ausgaben konnten nicht geladen werden.');
    }
  };

  // Listen for product refresh events (e.g., after CSV import)
  useEffect(() => {
    const unsubscribe = onProductsRefresh(() => {
      loadData();
    });
    return unsubscribe;
  }, []);

  const checkOnboarding = async () => {
    try {
      const hasSeenOnboarding = await AsyncStorage.getItem('hasSeenOnboarding');
      const prods = await getProducts();
      
      // Show onboarding only if user hasn't seen it AND has no products
      if (!hasSeenOnboarding && prods.length === 0) {
        Alert.alert(
          'Willkommen!',
          'Möchtest du mit Beispiel-Ausgaben starten, um die App kennenzulernen?\n\nDu kannst sie später jederzeit bearbeiten oder löschen.',
          [
            {
              text: 'Nein, selbst eingeben',
              onPress: async () => {
                await AsyncStorage.setItem('hasSeenOnboarding', 'true');
              },
              style: 'cancel'
            },
            {
              text: 'Ja, Beispiele laden',
              onPress: async () => {
                await AsyncStorage.setItem('hasSeenOnboarding', 'true');
                await loadExampleExpenses();
              }
            }
          ]
        );
      }
    } catch (error) {
      console.error('Error checking onboarding:', error);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadData();
      checkOnboarding();
      
      // Auto-navigate to category detail if openCategoryId is set (from Dashboard)
      const openCategoryId = route.params?.openCategoryId;
      if (openCategoryId) {
        const category = CATEGORIES.find(cat => cat.id === openCategoryId);
        if (category) {
          // Clear the param first to avoid re-navigation
          navigation.setParams({ openCategoryId: undefined });
          // Navigate to detail
          navigation.navigate('CategoryDetail', { category });
        }
      }
    }, [route.params?.openCategoryId])
  );

  const handleCategoryPress = (category) => {
    navigation.navigate('CategoryDetail', { category });
  };

  // Filter categories based on user selection
  const visibleCategories = CATEGORIES.filter(cat => {
    const selectedCategories = settings?.selectedCategories || [];
    // Show all if none selected, otherwise only show selected
    return selectedCategories.length === 0 || selectedCategories.includes(cat.id);
  });

  return (
    <ScrollView style={[styles.container, isDark && styles.containerDark]}>
      <View style={styles.grid}>
        {visibleCategories.map((category) => (
          <TouchableOpacity
            key={category.id}
            style={[styles.categoryCard, isDark && styles.categoryCardDark]}
            onPress={() => handleCategoryPress(category)}
          >
            <View style={[styles.iconContainer, { backgroundColor: category.color + '20' }]}>
              <Ionicons 
                name={category.iconName} 
                size={32} 
                color={category.color} 
              />
            </View>
            <Text style={[styles.categoryName, isDark && styles.textDark]}>
              {category.name}
            </Text>
            <View style={[styles.badge, { backgroundColor: category.color }]}>
              <Text style={styles.badgeText}>
                {productCounts[category.id] || 0}
              </Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>
      
      {Object.values(productCounts).every(c => c === 0) && (
        <Text style={[styles.hintText, isDark && styles.textDark]}>
          Wähle eine Kategorie und füge deine ersten Ausgaben hinzu
        </Text>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  containerDark: {
    backgroundColor: '#121212',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 15,
    gap: 15,
  },
  categoryCard: {
    width: '47%',
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 5,
  },
  categoryCardDark: {
    backgroundColor: '#1e1e1e',
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  categoryName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    textAlign: 'center',
  },
  textDark: {
    color: '#e0e0e0',
  },
  badge: {
    marginTop: 10,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    minWidth: 30,
    alignItems: 'center',
  },
  badgeText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  hintText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginTop: 20,
    marginHorizontal: 20,
  },
});
