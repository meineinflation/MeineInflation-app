import { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  TextInput,
  useColorScheme,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { CATEGORIES } from '../types';
import { addProduct, updateProduct, getProductByName, getProducts } from '../services/database';
import { emitProductsRefresh } from '../services/eventBus';
import { findBestMatch, findProductMatches, formatMerchantProductName } from '../utils/productMatcher';

export default function ReceiptReviewScreen({ route, navigation }) {
  const { receiptData, imageUri } = route.params;
  const [items, setItems] = useState([]);
  const [existingProducts, setExistingProducts] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(CATEGORIES[1]);
  const [showCategoryPicker, setShowCategoryPicker] = useState(null);
  const [showMatchPicker, setShowMatchPicker] = useState(null);
  const [receiptDate, setReceiptDate] = useState(receiptData?.date || formatToday());
  const [isSaving, setIsSaving] = useState(false);
  const [merchantName, setMerchantName] = useState(receiptData?.establishment || '');
  const [useMerchantPrefix, setUseMerchantPrefix] = useState(true);

  const toggleMerchantPrefix = () => {
    const newUseMerchantPrefix = !useMerchantPrefix;
    setUseMerchantPrefix(newUseMerchantPrefix);
    
    if (isInitialized) {
      setItems(prevItems => prevItems.map(item => {
        const newName = newUseMerchantPrefix && merchantName
          ? formatMerchantProductName(merchantName, item.rawName)
          : item.rawName;
        return { ...item, name: newName };
      }));
    }
  };
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    loadExistingProducts();
  }, []);

  useEffect(() => {
    if (receiptData?.lineItems && !isInitialized) {
      const processedItems = receiptData.lineItems.map((item, index) => {
        const rawName = item.description;
        const displayName = useMerchantPrefix && merchantName 
          ? formatMerchantProductName(merchantName, rawName)
          : rawName;
        
        return {
          id: index,
          name: displayName,
          rawName: rawName,
          price: item.unitPrice || item.lineTotal || 0,
          quantity: item.quantity || 1,
          unit: item.unit || null,
          selected: true,
          category: CATEGORIES[1],
          matchedProduct: null,
          matchScore: 0,
          matchType: null,
          useExisting: false,
        };
      });
      setItems(processedItems);
      setIsInitialized(true);
    }
  }, [receiptData, isInitialized, useMerchantPrefix, merchantName]);

  useEffect(() => {
    if (isInitialized && existingProducts.length > 0 && items.length > 0) {
      const hasNoMatches = items.every(item => !item.matchedProduct);
      if (hasNoMatches) {
        setItems(prevItems => prevItems.map(item => {
          const match = findBestMatch(item.rawName || item.name, existingProducts, item.category.id, 0.5);
          return {
            ...item,
            matchedProduct: match?.product || null,
            matchScore: match?.score || 0,
            matchType: match?.matchType || null,
            useExisting: match && match.score >= 0.7,
          };
        }));
      }
    }
  }, [existingProducts, isInitialized]);

  async function loadExistingProducts() {
    try {
      const products = await getProducts();
      setExistingProducts(products);
    } catch (error) {
      console.error('Error loading products:', error);
    }
  }

  function formatToday() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function formatDateDisplay(dateStr) {
    if (!dateStr) return '';
    const [year, month, day] = dateStr.split('-');
    return `${day}.${month}.${year}`;
  }

  const toggleItemSelection = (id) => {
    setItems(items.map(item => 
      item.id === id ? { ...item, selected: !item.selected } : item
    ));
  };

  const updateItemName = (id, name) => {
    setItems(items.map(item => {
      if (item.id !== id) return item;
      const match = findBestMatch(name, existingProducts, item.category.id, 0.5);
      return { 
        ...item, 
        name,
        rawName: name,
        matchedProduct: match?.product || null,
        matchScore: match?.score || 0,
        matchType: match?.matchType || null,
        useExisting: match && match.score >= 0.7,
      };
    }));
  };

  const updateItemPrice = (id, priceStr) => {
    const price = parseFloat(priceStr.replace(',', '.')) || 0;
    setItems(items.map(item => 
      item.id === id ? { ...item, price } : item
    ));
  };

  const updateItemQuantity = (id, qtyStr) => {
    const quantity = parseFloat(qtyStr.replace(',', '.')) || 1;
    setItems(items.map(item => 
      item.id === id ? { ...item, quantity } : item
    ));
  };

  const updateItemCategory = (id, category) => {
    setItems(items.map(item => 
      item.id === id ? { ...item, category } : item
    ));
    setShowCategoryPicker(null);
  };

  const selectMatch = (itemId, product) => {
    setItems(items.map(item => {
      if (item.id !== itemId) return item;
      return {
        ...item,
        matchedProduct: product,
        useExisting: true,
        matchScore: 1,
        matchType: 'exact',
      };
    }));
    setShowMatchPicker(null);
  };

  const toggleUseExisting = (id) => {
    setItems(items.map(item => {
      if (item.id !== id) return item;
      return { ...item, useExisting: !item.useExisting };
    }));
  };

  const clearMatch = (id) => {
    setItems(items.map(item => {
      if (item.id !== id) return item;
      return { 
        ...item, 
        matchedProduct: null, 
        useExisting: false,
        matchScore: 0,
        matchType: null,
      };
    }));
  };

  const removeItem = (id) => {
    setItems(items.filter(item => item.id !== id));
  };

  const selectedItems = items.filter(item => item.selected);
  const matchedCount = selectedItems.filter(item => item.useExisting && item.matchedProduct).length;
  const newCount = selectedItems.length - matchedCount;

  const saveItems = async () => {
    if (selectedItems.length === 0) {
      Alert.alert('Keine Artikel', 'Bitte wähle mindestens einen Artikel aus.');
      return;
    }

    setIsSaving(true);

    try {
      let savedCount = 0;
      let updatedCount = 0;

      for (const item of selectedItems) {
        if (item.useExisting && item.matchedProduct) {
          const existingProduct = item.matchedProduct;
          const historyEntry = {
            price: item.price,
            date: receiptDate,
            quantity: item.quantity !== 1 ? item.quantity : null,
            unit: item.unit,
          };
          
          const currentHistory = existingProduct.history || [];
          const newHistory = [...currentHistory, historyEntry];
          
          await updateProduct({
            ...existingProduct,
            currentPrice: item.price,
            history: newHistory,
            updatedAt: new Date().toISOString(),
            quantityValue: item.quantity !== 1 ? item.quantity : existingProduct.quantityValue,
            quantityUnit: item.unit || existingProduct.quantityUnit,
          });
          updatedCount++;
        } else {
          const existingProduct = await getProductByName(item.name.trim());

          if (existingProduct) {
            const historyEntry = {
              price: item.price,
              date: receiptDate,
              quantity: item.quantity !== 1 ? item.quantity : null,
              unit: item.unit,
            };
            
            const currentHistory = existingProduct.history || [];
            const newHistory = [...currentHistory, historyEntry];
            
            await updateProduct({
              ...existingProduct,
              currentPrice: item.price,
              history: newHistory,
              updatedAt: new Date().toISOString(),
              quantityValue: item.quantity !== 1 ? item.quantity : existingProduct.quantityValue,
              quantityUnit: item.unit || existingProduct.quantityUnit,
            });
            updatedCount++;
          } else {
            const now = new Date().toISOString();
            const id = `product_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
            
            await addProduct({
              id,
              name: item.name.trim(),
              category: item.category.id,
              unit: '€',
              frequency: 'einmalig',
              startPrice: item.price,
              currentPrice: item.price,
              weight: 0,
              history: [{
                price: item.price,
                date: receiptDate,
                quantity: item.quantity !== 1 ? item.quantity : null,
                unit: item.unit,
              }],
              createdAt: now,
              updatedAt: now,
              quantityValue: item.quantity !== 1 ? item.quantity : null,
              quantityUnit: item.unit || null,
            });
            savedCount++;
          }
        }
      }

      emitProductsRefresh();

      const message = [];
      if (savedCount > 0) message.push(`${savedCount} neu angelegt`);
      if (updatedCount > 0) message.push(`${updatedCount} aktualisiert`);

      Alert.alert(
        'Gespeichert',
        `${message.join(', ')}`,
        [
          { 
            text: 'OK', 
            onPress: () => navigation.navigate('Categories')
          }
        ]
      );
    } catch (error) {
      console.error('Error saving items:', error);
      Alert.alert('Fehler', 'Artikel konnten nicht gespeichert werden.');
    } finally {
      setIsSaving(false);
    }
  };

  const getMatchBadgeColor = (matchType) => {
    switch (matchType) {
      case 'exact': return '#4CAF50';
      case 'high': return '#8BC34A';
      case 'medium': return '#FF9800';
      case 'low': return '#9E9E9E';
      default: return '#9E9E9E';
    }
  };

  const getMatchLabel = (matchType) => {
    switch (matchType) {
      case 'exact': return 'Exakt';
      case 'high': return 'Sehr ähnlich';
      case 'medium': return 'Ähnlich';
      case 'low': return 'Möglich';
      default: return '';
    }
  };

  return (
    <KeyboardAvoidingView 
      style={[styles.container, isDark && styles.containerDark]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={[styles.header, isDark && styles.headerDark]}>
        <View style={styles.headerInfo}>
          {merchantName && (
            <View style={styles.merchantRow}>
              <Text style={[styles.establishment, isDark && styles.textDark]}>
                {merchantName}
              </Text>
              <TouchableOpacity 
                style={[styles.prefixToggle, useMerchantPrefix && styles.prefixToggleActive]}
                onPress={toggleMerchantPrefix}
              >
                <Text style={[styles.prefixToggleText, useMerchantPrefix && styles.prefixToggleTextActive]}>
                  {useMerchantPrefix ? 'Präfix AN' : 'Präfix AUS'}
                </Text>
              </TouchableOpacity>
            </View>
          )}
          <Text style={[styles.dateText, isDark && styles.textDarkMuted]}>
            Datum: {formatDateDisplay(receiptDate)}
          </Text>
        </View>
        <View style={styles.headerStats}>
          <Text style={[styles.itemCount, isDark && styles.textDark]}>
            {selectedItems.length} / {items.length}
          </Text>
          <Text style={[styles.itemCountLabel, isDark && styles.textDarkMuted]}>
            {matchedCount > 0 ? `${matchedCount} aktualisieren, ${newCount} neu` : 'ausgewählt'}
          </Text>
        </View>
      </View>

      <ScrollView style={styles.itemList} keyboardShouldPersistTaps="handled">
        {items.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="receipt-outline" size={48} color="#999" />
            <Text style={[styles.emptyText, isDark && styles.textDarkMuted]}>
              Keine Artikel erkannt
            </Text>
          </View>
        ) : (
          items.map((item) => (
            <View 
              key={item.id} 
              style={[
                styles.itemCard, 
                isDark && styles.itemCardDark,
                !item.selected && styles.itemCardDeselected,
                item.useExisting && item.matchedProduct && styles.itemCardMatched,
              ]}
            >
              <TouchableOpacity 
                style={styles.checkbox}
                onPress={() => toggleItemSelection(item.id)}
              >
                <Ionicons 
                  name={item.selected ? "checkbox" : "square-outline"} 
                  size={24} 
                  color={item.selected ? "#FF6B6B" : "#999"} 
                />
              </TouchableOpacity>

              <View style={styles.itemContent}>
                <TextInput
                  style={[styles.itemName, isDark && styles.inputDark]}
                  value={item.name}
                  onChangeText={(text) => updateItemName(item.id, text)}
                  placeholder="Produktname"
                  placeholderTextColor="#999"
                />

                {item.matchedProduct && (
                  <View style={styles.matchRow}>
                    <TouchableOpacity 
                      style={[
                        styles.matchBadge, 
                        { backgroundColor: item.useExisting ? getMatchBadgeColor(item.matchType) : '#9E9E9E' }
                      ]}
                      onPress={() => toggleUseExisting(item.id)}
                    >
                      <Ionicons 
                        name={item.useExisting ? "checkmark-circle" : "ellipse-outline"} 
                        size={14} 
                        color="#fff" 
                      />
                      <Text style={styles.matchBadgeText}>
                        {item.useExisting ? 'Aktualisiere: ' : 'Match: '}
                        {item.matchedProduct.name.substring(0, 20)}
                        {item.matchedProduct.name.length > 20 ? '...' : ''}
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.matchActionButton} onPress={() => setShowMatchPicker(item.id)}>
                      <Ionicons name="swap-horizontal" size={22} color="#666" />
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.matchActionButton} onPress={() => clearMatch(item.id)}>
                      <Ionicons name="close-circle" size={22} color="#999" />
                    </TouchableOpacity>
                  </View>
                )}

                {!item.matchedProduct && existingProducts.length > 0 && (
                  <TouchableOpacity 
                    style={styles.findMatchButton}
                    onPress={() => setShowMatchPicker(item.id)}
                  >
                    <Ionicons name="search" size={14} color="#666" />
                    <Text style={styles.findMatchText}>Produkt suchen</Text>
                  </TouchableOpacity>
                )}

                <View style={styles.itemRow}>
                  <TouchableOpacity 
                    style={[styles.categoryButton, { borderColor: item.category.color }]}
                    onPress={() => setShowCategoryPicker(showCategoryPicker === item.id ? null : item.id)}
                  >
                    <Ionicons name={item.category.iconName} size={16} color={item.category.color} />
                    <Text style={[styles.categoryText, { color: item.category.color }]}>
                      {item.category.name}
                    </Text>
                    <Ionicons name="chevron-down" size={14} color={item.category.color} />
                  </TouchableOpacity>

                  <View style={styles.priceRow}>
                    <Text style={[styles.euroSign, isDark && styles.textDarkMuted]}>€</Text>
                    <TextInput
                      style={[styles.priceInput, isDark && styles.inputDark]}
                      value={item.price.toString().replace('.', ',')}
                      onChangeText={(text) => updateItemPrice(item.id, text)}
                      keyboardType="decimal-pad"
                      placeholder="0,00"
                      placeholderTextColor="#999"
                    />
                  </View>
                </View>

                {showCategoryPicker === item.id && (
                  <View style={[styles.categoryPicker, isDark && styles.categoryPickerDark]}>
                    {CATEGORIES.map((cat) => (
                      <TouchableOpacity
                        key={cat.id}
                        style={[
                          styles.categoryOption,
                          item.category.id === cat.id && styles.categoryOptionSelected,
                        ]}
                        onPress={() => updateItemCategory(item.id, cat)}
                      >
                        <Ionicons name={cat.iconName} size={18} color={cat.color} />
                        <Text style={[styles.categoryOptionText, isDark && styles.textDark]}>
                          {cat.name}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                )}

                {item.quantity !== 1 && (
                  <View style={styles.quantityRow}>
                    <Text style={[styles.quantityLabel, isDark && styles.textDarkMuted]}>
                      Menge:
                    </Text>
                    <TextInput
                      style={[styles.quantityInput, isDark && styles.inputDark]}
                      value={item.quantity.toString().replace('.', ',')}
                      onChangeText={(text) => updateItemQuantity(item.id, text)}
                      keyboardType="decimal-pad"
                    />
                    {item.unit && (
                      <Text style={[styles.unitText, isDark && styles.textDarkMuted]}>
                        {item.unit}
                      </Text>
                    )}
                  </View>
                )}
              </View>

              <TouchableOpacity 
                style={styles.removeButton}
                onPress={() => removeItem(item.id)}
              >
                <Ionicons name="trash-outline" size={20} color="#FF6B6B" />
              </TouchableOpacity>
            </View>
          ))
        )}
      </ScrollView>

      <View style={[styles.footer, isDark && styles.footerDark]}>
        <TouchableOpacity 
          style={styles.cancelButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.cancelButtonText}>Abbrechen</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.saveButton, selectedItems.length === 0 && styles.saveButtonDisabled]}
          onPress={saveItems}
          disabled={isSaving || selectedItems.length === 0}
        >
          {isSaving ? (
            <Text style={styles.saveButtonText}>Speichere...</Text>
          ) : (
            <>
              <Ionicons name="checkmark" size={20} color="#fff" />
              <Text style={styles.saveButtonText}>
                {selectedItems.length} speichern
              </Text>
            </>
          )}
        </TouchableOpacity>
      </View>

      <Modal
        visible={showMatchPicker !== null}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowMatchPicker(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, isDark && styles.modalContentDark]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, isDark && styles.textDark]}>Produkt zuordnen</Text>
              <TouchableOpacity onPress={() => setShowMatchPicker(null)}>
                <Ionicons name="close" size={24} color={isDark ? '#fff' : '#333'} />
              </TouchableOpacity>
            </View>
            
            <ScrollView style={styles.matchList}>
              {showMatchPicker !== null && (() => {
                const currentItem = items.find(i => i.id === showMatchPicker);
                if (!currentItem) return null;
                
                const matches = findProductMatches(
                  currentItem.rawName || currentItem.name, 
                  existingProducts, 
                  currentItem.category.id,
                  20
                );
                
                if (matches.length === 0) {
                  return (
                    <Text style={[styles.noMatchesText, isDark && styles.textDarkMuted]}>
                      Keine ähnlichen Produkte gefunden
                    </Text>
                  );
                }
                
                return matches.map((match, idx) => (
                  <TouchableOpacity
                    key={match.product.id || idx}
                    style={[styles.matchOption, isDark && styles.matchOptionDark]}
                    onPress={() => selectMatch(showMatchPicker, match.product)}
                  >
                    <View style={styles.matchOptionInfo}>
                      <Text style={[styles.matchOptionName, isDark && styles.textDark]}>
                        {match.product.name}
                      </Text>
                      <Text style={[styles.matchOptionPrice, isDark && styles.textDarkMuted]}>
                        Letzter Preis: €{match.product.currentPrice?.toFixed(2).replace('.', ',')}
                      </Text>
                    </View>
                    <View style={[styles.matchScoreBadge, { backgroundColor: getMatchBadgeColor(match.matchType) }]}>
                      <Text style={styles.matchScoreText}>{Math.round(match.score * 100)}%</Text>
                    </View>
                  </TouchableOpacity>
                ));
              })()}
            </ScrollView>
            
            <TouchableOpacity 
              style={styles.createNewButton}
              onPress={() => {
                if (showMatchPicker !== null) {
                  clearMatch(showMatchPicker);
                }
                setShowMatchPicker(null);
              }}
            >
              <Ionicons name="add-circle-outline" size={20} color="#FF6B6B" />
              <Text style={styles.createNewText}>Als neues Produkt anlegen</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  containerDark: {
    backgroundColor: '#1a1a1a',
  },
  header: {
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  headerDark: {
    backgroundColor: '#2a2a2a',
    borderBottomColor: '#333',
  },
  headerInfo: {
    marginBottom: 8,
  },
  merchantRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  establishment: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  prefixToggle: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: '#eee',
  },
  prefixToggleActive: {
    backgroundColor: '#FF6B6B',
  },
  prefixToggleText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#666',
  },
  prefixToggleTextActive: {
    color: '#fff',
  },
  dateText: {
    fontSize: 14,
    color: '#666',
  },
  headerStats: {
    alignItems: 'flex-end',
  },
  itemCount: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FF6B6B',
  },
  itemCountLabel: {
    fontSize: 11,
    color: '#666',
  },
  textDark: {
    color: '#fff',
  },
  textDarkMuted: {
    color: '#999',
  },
  itemList: {
    flex: 1,
    padding: 12,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    marginTop: 12,
  },
  itemCard: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  itemCardDark: {
    backgroundColor: '#2a2a2a',
  },
  itemCardDeselected: {
    opacity: 0.5,
  },
  itemCardMatched: {
    borderLeftWidth: 3,
    borderLeftColor: '#4CAF50',
  },
  checkbox: {
    padding: 4,
    marginRight: 8,
  },
  itemContent: {
    flex: 1,
  },
  itemName: {
    fontSize: 15,
    fontWeight: '500',
    color: '#333',
    marginBottom: 6,
    padding: 0,
  },
  inputDark: {
    color: '#fff',
  },
  matchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 10,
  },
  matchActionButton: {
    padding: 6,
  },
  matchBadge: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 12,
    gap: 4,
  },
  matchBadgeText: {
    fontSize: 11,
    color: '#fff',
    fontWeight: '500',
  },
  findMatchButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
    marginBottom: 8,
    gap: 4,
  },
  findMatchText: {
    fontSize: 12,
    color: '#666',
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  categoryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderWidth: 1,
    borderRadius: 6,
  },
  categoryText: {
    fontSize: 12,
    marginHorizontal: 4,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  euroSign: {
    fontSize: 16,
    color: '#666',
    marginRight: 2,
  },
  priceInput: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    minWidth: 60,
    textAlign: 'right',
    padding: 0,
  },
  categoryPicker: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 10,
    padding: 8,
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
  },
  categoryPickerDark: {
    backgroundColor: '#333',
  },
  categoryOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 10,
    margin: 2,
    borderRadius: 6,
  },
  categoryOptionSelected: {
    backgroundColor: 'rgba(255,107,107,0.15)',
  },
  categoryOptionText: {
    fontSize: 13,
    marginLeft: 6,
    color: '#333',
  },
  quantityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  quantityLabel: {
    fontSize: 13,
    color: '#666',
    marginRight: 8,
  },
  quantityInput: {
    fontSize: 14,
    color: '#333',
    minWidth: 40,
    padding: 0,
  },
  unitText: {
    fontSize: 13,
    color: '#666',
    marginLeft: 4,
  },
  removeButton: {
    padding: 8,
  },
  footer: {
    flexDirection: 'row',
    padding: 16,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  footerDark: {
    backgroundColor: '#2a2a2a',
    borderTopColor: '#333',
  },
  cancelButton: {
    paddingVertical: 14,
    paddingHorizontal: 20,
    marginRight: 12,
  },
  cancelButtonText: {
    fontSize: 16,
    color: '#666',
  },
  saveButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FF6B6B',
    paddingVertical: 14,
    borderRadius: 12,
  },
  saveButtonDisabled: {
    backgroundColor: '#ccc',
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginLeft: 6,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '70%',
    paddingBottom: 30,
  },
  modalContentDark: {
    backgroundColor: '#2a2a2a',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  matchList: {
    padding: 16,
  },
  noMatchesText: {
    textAlign: 'center',
    color: '#666',
    paddingVertical: 20,
  },
  matchOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    backgroundColor: '#f5f5f5',
    borderRadius: 10,
    marginBottom: 8,
  },
  matchOptionDark: {
    backgroundColor: '#333',
  },
  matchOptionInfo: {
    flex: 1,
  },
  matchOptionName: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
    marginBottom: 2,
  },
  matchOptionPrice: {
    fontSize: 12,
    color: '#666',
  },
  matchScoreBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginLeft: 10,
  },
  matchScoreText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#fff',
  },
  createNewButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    marginHorizontal: 16,
    marginTop: 8,
    borderWidth: 1,
    borderColor: '#FF6B6B',
    borderRadius: 12,
    gap: 8,
  },
  createNewText: {
    fontSize: 15,
    fontWeight: '500',
    color: '#FF6B6B',
  },
});
