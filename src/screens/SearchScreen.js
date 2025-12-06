import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, TextInput, ScrollView, TouchableOpacity, Pressable, useColorScheme, Alert, Modal, Keyboard, TouchableWithoutFeedback } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { getProducts, updateProduct } from '../services/database';
import { getSettings } from '../services/settings';
import { CATEGORIES } from '../types';
import i18n from '../utils/i18n';
import BarcodeScanner from '../components/BarcodeScanner';

export default function SearchScreen({ navigation }) {
  const [products, setProducts] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [priceInputs, setPriceInputs] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [editName, setEditName] = useState('');
  const [editWeight, setEditWeight] = useState('');
  const [editUnit, setEditUnit] = useState('');
  const [editBarcode, setEditBarcode] = useState('');
  const [showScanner, setShowScanner] = useState(false);
  const [settings, setSettings] = useState(null);
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const loadProducts = async () => {
    setLoading(true);
    setError(null);
    try {
      const prods = await getProducts();
      setProducts(prods);
      const setts = await getSettings();
      setSettings(setts);
    } catch (err) {
      console.error('Error loading products:', err);
      setError('Fehler beim Laden der Artikel');
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadProducts();
    }, [])
  );

  const handleUpdatePrice = async (product, newPrice) => {
    const rawPrice = (newPrice ?? '').trim();
    if (!rawPrice) {
      Alert.alert('Fehler', 'Bitte gib einen Preis ein');
      return;
    }

    const price = parseFloat(rawPrice.replace(',', '.'));
    if (isNaN(price) || price <= 0) {
      Alert.alert('Fehler', 'Bitte gib einen gültigen Preis ein');
      return;
    }

    const updated = {
      ...product,
      currentPrice: price,
      history: [...(product.history || []), { price, date: new Date().toISOString() }],
      updatedAt: new Date().toISOString(),
    };

    try {
      await updateProduct(updated);
      setPriceInputs({ ...priceInputs, [product.id]: '' });
      await loadProducts();
      Alert.alert('Erfolg', `Preis für ${product.name} aktualisiert!`);
    } catch (error) {
      console.error('Error updating product:', error);
      Alert.alert('Fehler', 'Preis konnte nicht aktualisiert werden');
    }
  };

  const handleEditProduct = (product) => {
    console.log('🔍 SearchScreen - Edit Product:', {
      name: product.name,
      category: product.category,
      premiumEnabled: settings?.premiumEnabled,
      showButton: product.category === 'lebensmittel' && settings?.premiumEnabled
    });
    setEditingProduct(product);
    setEditName(product.name || '');
    setEditWeight(product.weight?.toString() || '');
    setEditUnit(product.unit || '');
    setEditBarcode(product.barcode || '');
    setEditModalVisible(true);
  };

  const handleOpenScanner = () => {
    if (!editingProduct || editingProduct.category !== 'lebensmittel') {
      Alert.alert('Hinweis', 'Barcode-Scanner ist nur für Lebensmittel verfügbar');
      return;
    }
    if (!settings?.premiumEnabled) {
      Alert.alert('Premium erforderlich', 'Der Barcode-Scanner ist nur für Premium-Nutzer verfügbar');
      return;
    }
    setEditModalVisible(false);
    setShowScanner(true);
  };

  const handleProductScanned = (scannedData) => {
    if (scannedData.name) {
      setEditName(scannedData.name);
    }
    if (scannedData.unit) {
      setEditUnit(scannedData.unit);
    }
    if (scannedData.barcode) {
      setEditBarcode(scannedData.barcode);
    }
    setShowScanner(false);
    setEditModalVisible(true);
  };

  const handleCloseScanner = () => {
    setShowScanner(false);
    setEditModalVisible(true);
  };

  const handleSaveEdit = async () => {
    if (!editName.trim()) {
      Alert.alert('Fehler', 'Bitte gib einen Namen ein');
      return;
    }

    const weight = parseFloat(editWeight.replace(',', '.'));
    if (isNaN(weight) || weight < 0) {
      Alert.alert('Fehler', 'Gewichtung muss mindestens 0 sein');
      return;
    }

    const updated = {
      ...editingProduct,
      name: editName.trim(),
      weight: weight,
      unit: editUnit.trim(),
      barcode: editBarcode.trim(),
      updatedAt: new Date().toISOString(),
    };

    try {
      await updateProduct(updated);
      setEditModalVisible(false);
      setEditingProduct(null);
      await loadProducts();
      Alert.alert('Erfolg', 'Artikel aktualisiert!');
    } catch (error) {
      console.error('Error updating product:', error);
      Alert.alert('Fehler', 'Artikel konnte nicht aktualisiert werden');
    }
  };

  const handleCancelEdit = () => {
    setEditModalVisible(false);
    setEditingProduct(null);
    setEditName('');
    setEditWeight('');
    setEditUnit('');
    setEditBarcode('');
  };

  const filteredProducts = products.filter(product => {
    if (!product) return false;
    const name = (product.name || '').toLowerCase();
    const category = (product.category || '').toLowerCase();
    const barcode = product.barcode || '';
    const query = searchQuery.toLowerCase();
    return name.includes(query) || category.includes(query) || barcode.includes(query);
  });

  return (
    <>
      <ScrollView style={[styles.container, isDark && styles.containerDark]}>
        <TextInput
          style={[styles.searchInput, isDark && styles.searchInputDark]}
          placeholder={i18n.t('search.placeholder')}
          placeholderTextColor={isDark ? '#666' : '#999'}
          value={searchQuery}
          onChangeText={setSearchQuery}
          autoCorrect={false}
        />

        <Text style={[styles.resultCount, isDark && styles.textDark]}>
          {filteredProducts.length} {filteredProducts.length === 1 ? i18n.t('search.resultSingular') : i18n.t('search.resultPlural')}
        </Text>

        {loading && (
          <View style={styles.emptyState}>
            <Text style={[styles.emptyText, isDark && styles.textDark]}>Lade Artikel...</Text>
          </View>
        )}

        {error && (
          <View style={styles.emptyState}>
            <Text style={[styles.errorText, isDark && styles.textDark]}>{error}</Text>
            <TouchableOpacity style={styles.retryButton} onPress={loadProducts}>
              <Text style={styles.retryButtonText}>Erneut versuchen</Text>
            </TouchableOpacity>
          </View>
        )}

        {!loading && !error && (
          <View style={styles.productsList}>
            {filteredProducts.length === 0 ? (
              <View style={styles.emptyState}>
                <Text style={[styles.emptyText, isDark && styles.textDark]}>
                  {searchQuery ? i18n.t('search.noResults') : i18n.t('search.noProducts')}
                </Text>
              </View>
            ) : (
              filteredProducts.map(product => {
                const startPrice = parseFloat(product.startPrice);
                const currentPrice = parseFloat(product.currentPrice);
                const safeStartPrice = Number.isFinite(startPrice) ? startPrice : 0;
                const safeCurrentPrice = Number.isFinite(currentPrice) ? currentPrice : 0;
                
                const categoryInfo = CATEGORIES.find(c => c.id === product.category) || { iconName: 'cube', name: 'Sonstiges', color: '#607D8B' };
                
                return (
                  <Pressable 
                    key={product.id} 
                    style={({ pressed }) => [
                      styles.productCard, 
                      isDark && styles.productCardDark,
                      pressed && { opacity: 0.7 }
                    ]}
                    onPress={() => {
                      const category = CATEGORIES.find(c => c.id === product.category);
                      if (category) {
                        navigation.navigate('CategoryDetail', { 
                          category, 
                          viewProductId: product.id 
                        });
                      }
                    }}
                  >
                    <View style={styles.productHeader}>
                      <View style={styles.productNameRow}>
                        <View style={[styles.categoryIconWrapper, { backgroundColor: categoryInfo.color + '20' }]}>
                          <Ionicons 
                            name={categoryInfo.iconName} 
                            size={16} 
                            color={categoryInfo.color} 
                          />
                        </View>
                        <Text style={[styles.productName, isDark && styles.textDark]}>{product.name || 'Unbenannt'}</Text>
                      </View>
                      <Pressable 
                        style={styles.editButton}
                        onPress={(e) => {
                          e.stopPropagation();
                          handleEditProduct(product);
                        }}
                        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                      >
                        <Ionicons name="pencil" size={18} color={isDark ? '#fff' : '#333'} />
                      </Pressable>
                    </View>
                    {product.barcode && (
                      <View style={styles.barcodeRow}>
                        <Ionicons name="barcode-outline" size={14} color={isDark ? '#999' : '#666'} />
                        <Text style={[styles.barcodeLabel, isDark && styles.textDark]}>
                          {product.barcode}
                        </Text>
                      </View>
                    )}
                    <Text style={[styles.categoryLabel, isDark && styles.textDark]}>
                      {categoryInfo.name}
                    </Text>
                    <Text style={[styles.productDetails, isDark && styles.textDark]}>
                      {product.unit && product.unit.trim() && product.unit !== 'Monat' 
                        ? `${product.unit} • ` 
                        : product.quantityUnit && product.quantityValue 
                          ? `${product.quantityValue} ${product.quantityUnit} • ` 
                          : ''
                      }Gewichtung: {product.weight || 0}%
                    </Text>
                    <View style={styles.priceRow}>
                      <Text style={[styles.priceLabel, isDark && styles.textDark]}>
                        Start: €{safeStartPrice.toFixed(2)}
                      </Text>
                      <Text style={[styles.priceLabel, isDark && styles.textDark]}>
                        Aktuell: €{safeCurrentPrice.toFixed(2)}
                      </Text>
                    </View>
                  <View style={styles.priceInputRow}>
                    <TextInput
                      style={[styles.priceInput, isDark && styles.inputDark]}
                      placeholder="Neuer Preis..."
                      placeholderTextColor={isDark ? '#666' : '#999'}
                      keyboardType="decimal-pad"
                      value={priceInputs[product.id] || ''}
                      onChangeText={(text) => setPriceInputs({ ...priceInputs, [product.id]: text })}
                    />
                    <TouchableOpacity
                      style={[
                        styles.confirmButton,
                        (!priceInputs[product.id] || !priceInputs[product.id].trim()) && styles.confirmButtonDisabled
                      ]}
                      onPress={() => handleUpdatePrice(product, priceInputs[product.id])}
                      disabled={!priceInputs[product.id] || !priceInputs[product.id].trim()}
                    >
                      <Text style={styles.confirmButtonText}>✓</Text>
                    </TouchableOpacity>
                    </View>
                  </Pressable>
                );
              })
            )}
          </View>
        )}
      </ScrollView>

      {/* Edit Product Modal */}
      <Modal
        visible={editModalVisible}
        animationType="fade"
        transparent={true}
        onRequestClose={handleCancelEdit}
      >
        <TouchableWithoutFeedback onPress={handleCancelEdit}>
          <View style={styles.modalOverlay}>
            <TouchableWithoutFeedback onPress={(e) => e.stopPropagation()}>
              <ScrollView 
                contentContainerStyle={styles.modalScrollContainer}
                keyboardShouldPersistTaps="handled"
              >
                <View style={[styles.modalContent, isDark && styles.modalContentDark]}>
                  <Text style={[styles.modalTitle, isDark && styles.textDark]}>Artikel bearbeiten</Text>
                  
                  <Text style={[styles.label, isDark && styles.textDark]}>Name</Text>
                  <TextInput
                    style={[styles.modalInput, isDark && styles.modalInputDark]}
                    placeholder="Artikel-Name"
                    placeholderTextColor={isDark ? '#666' : '#999'}
                    value={editName}
                    onChangeText={setEditName}
                    autoCapitalize="sentences"
                  />

                  <Text style={[styles.label, isDark && styles.textDark]}>Gewichtung (%)</Text>
                  <TextInput
                    style={[styles.modalInput, isDark && styles.modalInputDark]}
                    placeholder="z.B. 15"
                    placeholderTextColor={isDark ? '#666' : '#999'}
                    value={editWeight}
                    onChangeText={setEditWeight}
                    keyboardType="decimal-pad"
                  />

                  <Text style={[styles.label, isDark && styles.textDark]}>Einheit (optional)</Text>
                  <TextInput
                    style={[styles.modalInput, isDark && styles.modalInputDark]}
                    placeholder="z.B. 500g, 1L, Monat"
                    placeholderTextColor={isDark ? '#666' : '#999'}
                    value={editUnit}
                    onChangeText={setEditUnit}
                    autoCapitalize="none"
                  />

                  {editingProduct?.category === 'lebensmittel' && settings?.premiumEnabled && (
                    <>
                      <View style={{ height: 16 }} />
                      <TouchableOpacity
                        style={[styles.barcodeScanButton, isDark && styles.barcodeScanButtonDark]}
                        onPress={handleOpenScanner}
                      >
                        <Ionicons name="barcode-outline" size={20} color="#007AFF" />
                        <Text style={styles.barcodeScanButtonText}>Barcode scannen</Text>
                      </TouchableOpacity>
                    </>
                  )}

                  <View style={styles.modalButtons}>
                    <TouchableOpacity 
                      style={[styles.modalButton, styles.cancelButton]}
                      onPress={handleCancelEdit}
                    >
                      <Text style={[styles.modalButtonText, { color: '#333' }]}>Abbrechen</Text>
                    </TouchableOpacity>
                    <TouchableOpacity 
                      style={[styles.modalButton, styles.saveButton]}
                      onPress={handleSaveEdit}
                    >
                      <Text style={styles.modalButtonText}>Speichern</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </ScrollView>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>

      {/* Barcode Scanner Modal */}
      {showScanner && editingProduct?.category === 'lebensmittel' && settings?.premiumEnabled && (
        <Modal visible={showScanner} animationType="slide">
          <BarcodeScanner 
            onClose={handleCloseScanner} 
            onProductScanned={handleProductScanned} 
          />
        </Modal>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  containerDark: {
    backgroundColor: '#1a1a1a',
  },
  title: {
    fontSize: 26,
    fontWeight: '600',
    color: '#333',
    marginBottom: 20,
  },
  textDark: {
    color: '#fff',
  },
  searchInput: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 15,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#ddd',
    marginBottom: 15,
  },
  searchInputDark: {
    backgroundColor: '#2a2a2a',
    borderColor: '#444',
    color: '#fff',
  },
  resultCount: {
    fontSize: 14,
    color: '#666',
    marginBottom: 15,
  },
  productsList: {
    gap: 15,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
  },
  errorText: {
    fontSize: 16,
    color: '#ff4444',
    textAlign: 'center',
    marginBottom: 15,
  },
  retryButton: {
    backgroundColor: '#FF6B6B',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  productCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 15,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  productCardDark: {
    backgroundColor: '#2a2a2a',
  },
  productHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  productNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  categoryIconWrapper: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  productName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  categoryLabel: {
    fontSize: 12,
    color: '#999',
    marginBottom: 4,
  },
  barcodeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 4,
  },
  barcodeLabel: {
    fontSize: 12,
    color: '#666',
  },
  productDetails: {
    fontSize: 14,
    color: '#666',
    marginBottom: 10,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  priceLabel: {
    fontSize: 14,
    color: '#666',
  },
  priceInputRow: {
    flexDirection: 'row',
    gap: 10,
  },
  priceInput: {
    flex: 1,
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
    padding: 10,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  inputDark: {
    backgroundColor: '#1a1a1a',
    borderColor: '#444',
    color: '#fff',
  },
  confirmButton: {
    backgroundColor: '#4CAF50',
    borderRadius: 8,
    width: 50,
    justifyContent: 'center',
    alignItems: 'center',
  },
  confirmButtonDisabled: {
    backgroundColor: '#ccc',
    opacity: 0.5,
  },
  confirmButtonText: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
  },
  editButton: {
    padding: 8,
  },
  /* Modal Styles */
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalScrollContainer: {
    flexGrow: 1,
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginHorizontal: '7.5%',
    marginVertical: 50,
  },
  modalContentDark: {
    backgroundColor: '#2a2a2a',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 20,
    color: '#333',
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    color: '#333',
  },
  modalInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    marginBottom: 15,
    fontSize: 16,
    backgroundColor: '#f9f9f9',
  },
  modalInputDark: {
    backgroundColor: '#1a1a1a',
    borderColor: '#444',
    color: '#fff',
  },
  barcodeScanButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#E3F2FD',
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: '#007AFF',
  },
  barcodeScanButtonDark: {
    backgroundColor: '#1a2a3a',
    borderColor: '#007AFF',
  },
  barcodeScanButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#007AFF',
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 20,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#ddd',
  },
  saveButton: {
    backgroundColor: '#4CAF50',
  },
  modalButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
});
