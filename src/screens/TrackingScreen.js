import { useState, useCallback, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, useColorScheme, Alert, TextInput, Keyboard } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { getProducts, addProduct, getSettings } from '../services/database';
import { onProductsRefresh } from '../services/eventBus';
import { CATEGORIES, DEFAULT_PRODUCTS_AT, DEFAULT_PRODUCTS_DE } from '../types';
import { getFilteredAndSortedCategories } from '../utils/categoryUtils';
import i18n from '../utils/i18n';

export default function TrackingScreen({ navigation, route }) {
  const [productCounts, setProductCounts] = useState({});
  const [settings, setSettings] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [allProducts, setAllProducts] = useState([]);
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const loadData = async () => {
    try {
      const [prods, userSettings] = await Promise.all([getProducts(), getSettings()]);
      setSettings(userSettings);
      setAllProducts(prods);
      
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

  // Filter and sort categories based on user selection and order
  const visibleCategories = getFilteredAndSortedCategories(
    settings?.selectedCategories,
    settings?.categoryOrder
  );

  // Filter products based on search
  const filteredProducts = allProducts.filter(product => {
    if (!searchQuery.trim()) return false;
    const query = searchQuery.toLowerCase();
    return product.name.toLowerCase().includes(query) ||
           product.category.toLowerCase().includes(query) ||
           (product.barcode && product.barcode.includes(query));
  });

  const handleEditProduct = (product) => {
    const category = CATEGORIES.find(cat => cat.id === product.category);
    navigation.navigate('CategoryDetail', {
      category: category,
      editProductId: product.id
    });
  };

  const handleViewProduct = (product) => {
    const category = CATEGORIES.find(cat => cat.id === product.category);
    navigation.navigate('CategoryDetail', {
      category: category,
      viewProductId: product.id
    });
  };

  const showSearchResults = searchQuery.trim().length > 0;

  return (
    <ScrollView style={[styles.container, isDark && styles.containerDark]}>
      {/* Search Bar */}
      <View style={[styles.searchContainer, isDark && styles.searchContainerDark]}>
        <Ionicons name="search" size={20} color={isDark ? '#999' : '#666'} style={styles.searchIcon} />
        <TextInput
          style={[styles.searchInput, isDark && styles.searchInputDark]}
          placeholder="Suche nach Name, Kategorie oder Barcode..."
          placeholderTextColor={isDark ? '#666' : '#999'}
          value={searchQuery}
          onChangeText={setSearchQuery}
          returnKeyType="search"
          onSubmitEditing={() => Keyboard.dismiss()}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')} style={styles.clearButton}>
            <Ionicons name="close-circle" size={20} color={isDark ? '#999' : '#666'} />
          </TouchableOpacity>
        )}
      </View>

      {/* Receipt Scanner Button */}
      <TouchableOpacity 
        style={[styles.receiptScannerButton, isDark && styles.receiptScannerButtonDark]}
        onPress={() => navigation.navigate('ReceiptScanner')}
      >
        <View style={styles.receiptScannerIcon}>
          <Ionicons name="receipt-outline" size={24} color="#FF6B6B" />
        </View>
        <View style={styles.receiptScannerText}>
          <Text style={[styles.receiptScannerTitle, isDark && styles.textDark]}>
            Beleg scannen
          </Text>
          <Text style={[styles.receiptScannerSubtitle, isDark && styles.textDarkMuted]}>
            Kassenzettel fotografieren und automatisch erfassen
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={isDark ? '#666' : '#999'} />
      </TouchableOpacity>

      {/* Search Results */}
      {showSearchResults ? (
        <View style={styles.searchResults}>
          {filteredProducts.length > 0 ? (
            filteredProducts.map((product) => {
              const category = CATEGORIES.find(cat => cat.id === product.category);
              const displayUnit = product.unit && product.unit !== 'Monat' 
                ? product.unit 
                : (product.quantityValue && product.quantityUnit 
                  ? `${product.quantityValue} ${product.quantityUnit}` 
                  : '');
              
              return (
                <TouchableOpacity
                  key={product.id}
                  style={[styles.searchResultItem, isDark && styles.searchResultItemDark]}
                  onPress={() => handleViewProduct(product)}
                >
                  <View style={styles.searchResultLeft}>
                    <View style={[styles.searchResultIcon, { backgroundColor: category?.color + '20' }]}>
                      <Ionicons name={category?.iconName || 'cube'} size={24} color={category?.color || '#666'} />
                    </View>
                    <View style={styles.searchResultInfo}>
                      <Text style={[styles.searchResultName, isDark && styles.textDark]}>{product.name}</Text>
                      <Text style={[styles.searchResultDetails, isDark && styles.textDarkMuted]}>
                        {category?.name || product.category}
                        {displayUnit && ` • ${displayUnit}`}
                        {` • Gewichtung: ${product.weight}%`}
                      </Text>
                    </View>
                  </View>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <TouchableOpacity
                      style={{ padding: 8, marginRight: 4 }}
                      onPress={(e) => {
                        e.stopPropagation();
                        handleEditProduct(product);
                      }}
                      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                    >
                      <Ionicons name="pencil" size={18} color={isDark ? '#fff' : '#333'} />
                    </TouchableOpacity>
                    <Ionicons name="chevron-forward" size={20} color={isDark ? '#666' : '#999'} />
                  </View>
                </TouchableOpacity>
              );
            })
          ) : (
            <View style={styles.noResults}>
              <Ionicons name="search-outline" size={48} color={isDark ? '#666' : '#ccc'} />
              <Text style={[styles.noResultsText, isDark && styles.textDarkMuted]}>
                Keine Artikel gefunden
              </Text>
            </View>
          )}
        </View>
      ) : (
        // Category Grid (only show when not searching)
        <>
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
        </>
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
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    margin: 15,
    marginBottom: 10,
    paddingHorizontal: 15,
    paddingVertical: 12,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  searchContainerDark: {
    backgroundColor: '#1e1e1e',
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#000',
  },
  searchInputDark: {
    color: '#e0e0e0',
  },
  clearButton: {
    padding: 5,
  },
  receiptScannerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    marginHorizontal: 15,
    marginBottom: 15,
    paddingHorizontal: 15,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#FF6B6B',
    borderStyle: 'dashed',
  },
  receiptScannerButtonDark: {
    backgroundColor: '#1e1e1e',
    borderColor: '#FF6B6B',
  },
  receiptScannerIcon: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: 'rgba(255,107,107,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  receiptScannerText: {
    flex: 1,
  },
  receiptScannerTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  receiptScannerSubtitle: {
    fontSize: 13,
    color: '#666',
  },
  searchResults: {
    padding: 15,
    paddingTop: 5,
  },
  searchResultItem: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 15,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  searchResultItemDark: {
    backgroundColor: '#1e1e1e',
  },
  searchResultLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  searchResultIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  searchResultInfo: {
    flex: 1,
  },
  searchResultName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  searchResultDetails: {
    fontSize: 13,
    color: '#666',
  },
  noResults: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  noResultsText: {
    fontSize: 16,
    color: '#999',
    marginTop: 12,
  },
  textDarkMuted: {
    color: '#999',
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
