import { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, useColorScheme, Alert, Modal } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getProducts, addProduct, updateProduct, deleteProduct, getSettings } from '../services/database';
import { DEFAULT_PRODUCTS_AT, DEFAULT_PRODUCTS_DE } from '../types';
import BarcodeScanner from '../components/BarcodeScanner';
import i18n from '../utils/i18n';

const FREE_PRODUCT_LIMIT = 5;

export default function TrackingScreen() {
  const [products, setProducts] = useState([]);
  const [isPremium, setIsPremium] = useState(false);
  const [country, setCountry] = useState('AT');
  const [showAddForm, setShowAddForm] = useState(false);
  const [showScanner, setShowScanner] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [priceInputs, setPriceInputs] = useState({});
  const [newProduct, setNewProduct] = useState({
    name: '',
    unit: '',
    price: '',
    weight: '',
    category: 'lebensmittel',
    barcode: '',
  });
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const loadData = async () => {
    try {
      const prods = await getProducts();
      setProducts(prods);
      
      const settings = await getSettings();
      setIsPremium(settings.isPremium);
      setCountry(settings.country);
    } catch (error) {
      console.error('Error loading tracking data:', error);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const handleAddProduct = async () => {
    if (!newProduct.name || !newProduct.price || !newProduct.weight) {
      Alert.alert('Fehler', 'Bitte fülle alle Felder aus');
      return;
    }

    // Premium-Limit deaktiviert für Testphase
    // if (!isPremium && products.length >= FREE_PRODUCT_LIMIT) {
    //   Alert.alert(
    //     i18n.t('tracking.limitReached'),
    //     i18n.t('tracking.limitMessage'),
    //     [
    //       { text: i18n.t('common.cancel'), style: 'cancel' },
    //       { text: i18n.t('tracking.upgradeToPremium'), onPress: () => {} },
    //     ]
    //   );
    //   return;
    // }

    // Unterstütze deutsches Komma als Dezimaltrennzeichen
    const price = parseFloat(newProduct.price.replace(',', '.'));
    const weight = parseFloat(newProduct.weight.replace(',', '.'));

    const product = {
      id: Date.now().toString(),
      name: newProduct.name,
      category: newProduct.category,
      unit: newProduct.unit || '1 Stk',
      startPrice: price,
      currentPrice: price,
      weight,
      history: [{ price, date: new Date().toISOString() }],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...(newProduct.barcode && { barcode: newProduct.barcode }),
    };

    try {
      await addProduct(product);
      setNewProduct({ name: '', unit: '', price: '', weight: '', category: 'lebensmittel', barcode: '' });
      setShowAddForm(false);
      await loadData();
    } catch (error) {
      console.error('Error adding product:', error);
      Alert.alert('Fehler', 'Produkt konnte nicht hinzugefügt werden');
    }
  };

  const handleUpdatePrice = async (product, newPrice) => {
    // Unterstütze deutsches Komma als Dezimaltrennzeichen
    const price = parseFloat(newPrice.replace(',', '.'));
    if (isNaN(price) || price <= 0) {
      Alert.alert('Fehler', 'Bitte gib einen gültigen Preis ein');
      return;
    }

    const updated = {
      ...product,
      currentPrice: price,
      history: [...product.history, { price, date: new Date().toISOString() }],
      updatedAt: new Date().toISOString(),
    };

    try {
      await updateProduct(updated);
      setPriceInputs({ ...priceInputs, [product.id]: '' });
      await loadData();
      Alert.alert('Erfolg', `Preis für ${product.name} aktualisiert!`);
    } catch (error) {
      console.error('Error updating product:', error);
      Alert.alert('Fehler', 'Preis konnte nicht aktualisiert werden');
    }
  };

  const handleDeleteProduct = (product) => {
    Alert.alert(
      'Produkt löschen',
      `Möchtest du "${product.name}" wirklich löschen?`,
      [
        { text: i18n.t('common.cancel'), style: 'cancel' },
        {
          text: i18n.t('common.delete'),
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteProduct(product.id);
              await loadData();
            } catch (error) {
              console.error('Error deleting product:', error);
            }
          },
        },
      ]
    );
  };

  const handleProductScanned = (scannedData) => {
    // Prüfe, ob Barcode bereits existiert
    const existingProduct = products.find(p => p.barcode === scannedData.barcode);
    
    if (existingProduct) {
      // Produkt existiert bereits - zeige Alert und fokussiere auf Preis-Update
      Alert.alert(
        'Produkt gefunden!',
        `"${existingProduct.name}" ist bereits in deiner Liste. Scrolle zum Produkt, um einen neuen Preis einzugeben.`,
        [{ text: 'OK' }]
      );
      return;
    }
    
    // Neues Produkt - Pre-fill form mit gescannten Daten
    setNewProduct({
      name: scannedData.name || '',
      unit: scannedData.unit || '',
      price: '',
      weight: '',
      category: 'lebensmittel',
      barcode: scannedData.barcode || '',
    });
    setShowAddForm(true);
  };
  
  const handleCloseScan = () => {
    setShowScanner(false);
  };
  
  const handleOpenScan = () => {
    setShowScanner(true);
  };

  const loadDefaultProducts = async () => {
    // Premium-Limit deaktiviert für Testphase
    // if (!isPremium && products.length >= FREE_PRODUCT_LIMIT) {
    //   Alert.alert(
    //     i18n.t('tracking.limitReached'),
    //     i18n.t('tracking.limitMessage')
    //   );
    //   return;
    // }

    try {
      const defaultProducts = country === 'AT' ? DEFAULT_PRODUCTS_AT : DEFAULT_PRODUCTS_DE;
      // Alle Standard-Produkte laden (kein Limit für Testphase)
      const productsToAdd = defaultProducts;
      
      const now = new Date().toISOString();
      
      for (let i = 0; i < productsToAdd.length; i++) {
        const defaultProd = productsToAdd[i];
        const product = {
          id: `default-${defaultProd.name.toLowerCase()}-${Date.now()}-${i}`,
          ...defaultProd,
          currentPrice: defaultProd.startPrice,
          history: [{ price: defaultProd.startPrice, date: now }],
          createdAt: now,
          updatedAt: now,
        };
        await addProduct(product);
      }
      await loadData();
    } catch (error) {
      console.error('Error loading default products:', error);
    }
  };

  return (
    <ScrollView style={[styles.container, isDark && styles.containerDark]}>
      {products.length === 0 && (
        <TouchableOpacity 
          style={styles.defaultButton}
          onPress={loadDefaultProducts}
        >
          <Text style={styles.defaultButtonText}>
            {country === 'AT' 
              ? 'Standard AT-Produkte laden (Milch, Bananen, Butter, Faschiertes, Brot)'
              : 'Standard DE-Produkte laden (Milch, Bananen, Butter, Hackfleisch, Brot)'}
          </Text>
        </TouchableOpacity>
      )}

      <View style={styles.buttonRow}>
        <TouchableOpacity 
          style={[styles.addButton, styles.addButtonHalf]}
          onPress={() => setShowAddForm(true)}
        >
          <Text style={styles.addButtonText}>+ {i18n.t('tracking.addProduct')}</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.scanButton, styles.addButtonHalf]}
          onPress={handleOpenScan}
        >
          <Text style={styles.scanButtonText}>📷 Barcode</Text>
        </TouchableOpacity>
      </View>

      {/* Limit-Anzeige ausgeblendet für Testphase */}
      {/* {!isPremium && (
        <Text style={[styles.limitText, isDark && styles.textDark]}>
          {products.length}/{FREE_PRODUCT_LIMIT} Produkte (Free Version)
        </Text>
      )} */}

      <View style={styles.productsList}>
        {products.map(product => (
          <View key={product.id} style={[styles.productCard, isDark && styles.productCardDark]}>
            <View style={styles.productHeader}>
              <Text style={[styles.productName, isDark && styles.textDark]}>{product.name}</Text>
              <TouchableOpacity onPress={() => handleDeleteProduct(product)}>
                <Text style={styles.deleteButton}>×</Text>
              </TouchableOpacity>
            </View>
            <Text style={[styles.productDetails, isDark && styles.textDark]}>
              {product.unit} • Gewichtung: {product.weight}%
            </Text>
            <View style={styles.priceRow}>
              <Text style={[styles.priceLabel, isDark && styles.textDark]}>
                Start: €{product.startPrice.toFixed(2)}
              </Text>
              <Text style={[styles.priceLabel, isDark && styles.textDark]}>
                Aktuell: €{product.currentPrice.toFixed(2)}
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
                style={styles.confirmButton}
                onPress={() => handleUpdatePrice(product, priceInputs[product.id])}
              >
                <Text style={styles.confirmButtonText}>✓</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </View>

      <Modal visible={showAddForm} animationType="slide" transparent={true}>
        <View style={styles.modalContainer}>
          <View style={[styles.modalContent, isDark && styles.modalContentDark]}>
            <Text style={[styles.modalTitle, isDark && styles.textDark]}>
              {i18n.t('tracking.addProduct')}
            </Text>
            
            <TextInput
              style={[styles.input, isDark && styles.inputDark]}
              placeholder={i18n.t('tracking.productName')}
              placeholderTextColor={isDark ? '#666' : '#999'}
              value={newProduct.name}
              onChangeText={(text) => setNewProduct({ ...newProduct, name: text })}
            />
            
            <TextInput
              style={[styles.input, isDark && styles.inputDark]}
              placeholder={i18n.t('tracking.unit')}
              placeholderTextColor={isDark ? '#666' : '#999'}
              value={newProduct.unit}
              onChangeText={(text) => setNewProduct({ ...newProduct, unit: text })}
            />
            
            <TextInput
              style={[styles.input, isDark && styles.inputDark]}
              placeholder={i18n.t('tracking.price')}
              placeholderTextColor={isDark ? '#666' : '#999'}
              keyboardType="decimal-pad"
              value={newProduct.price}
              onChangeText={(text) => setNewProduct({ ...newProduct, price: text })}
            />
            
            <TextInput
              style={[styles.input, isDark && styles.inputDark]}
              placeholder={i18n.t('tracking.weight')}
              placeholderTextColor={isDark ? '#666' : '#999'}
              keyboardType="decimal-pad"
              value={newProduct.weight}
              onChangeText={(text) => setNewProduct({ ...newProduct, weight: text })}
            />
            
            <View style={styles.modalButtons}>
              <TouchableOpacity 
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setShowAddForm(false)}
              >
                <Text style={styles.cancelButtonText}>{i18n.t('common.cancel')}</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.modalButton, styles.saveButton]}
                onPress={handleAddProduct}
              >
                <Text style={styles.saveButtonText}>{i18n.t('common.save')}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Barcode Scanner Modal */}
      {showScanner && (
        <Modal
          visible={true}
          animationType="slide"
          onRequestClose={handleCloseScan}
        >
          <BarcodeScanner
            key={Date.now()}
            onClose={handleCloseScan}
            onProductScanned={handleProductScanned}
          />
        </Modal>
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
  defaultButton: {
    backgroundColor: '#4CAF50',
    margin: 20,
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  defaultButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  buttonRow: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginBottom: 10,
    gap: 10,
  },
  addButton: {
    backgroundColor: '#FF6B6B',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  addButtonHalf: {
    flex: 1,
  },
  addButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  scanButton: {
    backgroundColor: '#4CAF50',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  scanButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  limitText: {
    textAlign: 'center',
    fontSize: 14,
    color: '#666',
    marginBottom: 10,
  },
  textDark: {
    color: '#e0e0e0',
  },
  productsList: {
    padding: 20,
    paddingTop: 10,
  },
  productCard: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 15,
    marginBottom: 15,
  },
  productCardDark: {
    backgroundColor: '#1e1e1e',
  },
  productHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },
  productName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  deleteButton: {
    fontSize: 30,
    color: '#ff4444',
    fontWeight: 'bold',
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
  input: {
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginTop: 5,
  },
  inputDark: {
    backgroundColor: '#2a2a2a',
    color: '#e0e0e0',
  },
  priceInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 5,
  },
  priceInput: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginRight: 10,
  },
  confirmButton: {
    backgroundColor: '#4CAF50',
    borderRadius: 8,
    width: 50,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
  },
  confirmButtonText: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 20,
    width: '90%',
    maxWidth: 400,
  },
  modalContentDark: {
    backgroundColor: '#1e1e1e',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#333',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  modalButton: {
    flex: 1,
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginHorizontal: 5,
  },
  cancelButton: {
    backgroundColor: '#e0e0e0',
  },
  cancelButtonText: {
    color: '#333',
    fontWeight: 'bold',
  },
  saveButton: {
    backgroundColor: '#FF6B6B',
  },
  saveButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
});
