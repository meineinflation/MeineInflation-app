import { useState, useCallback, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, useColorScheme, Alert, Modal, Switch, Platform, Keyboard, TouchableWithoutFeedback, KeyboardAvoidingView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { getProducts, addProduct, updateProduct, deleteProduct, getSettings } from '../services/database';
import { onProductsRefresh } from '../services/eventBus';
import { CATEGORIES, EXPENSE_TYPES, EXPENSE_TYPE_WEIGHTS } from '../types';
import BarcodeScanner from '../components/BarcodeScanner';
import i18n from '../utils/i18n';
import { suggestWeight } from '../utils/weightSuggestions';
import { checkAndRecalculateWeights } from '../utils/autoRecalculation';
import { getBitcoinPrice, eurToSats, formatSats } from '../services/bitcoin';
import { calculatePricePerUnit, formatPricePerUnit, normalizeQuantity, QUANTITY_UNITS, detectShrinkflation } from '../utils/pricePerUnit';
import { isFreePremiumPeriod, checkPremiumStatus } from '../services/premiumService';
import { calculateProductInflation } from '../utils/priceHelpers';

export default function CategoryDetailScreen({ route, navigation }) {
  const { category, editProductId, viewProductId } = route.params;
  const categoryInfo = CATEGORIES.find(c => c.id === category?.id) || category || { color: '#666', iconName: 'cube', name: 'Kategorie' };
  
  const [products, setProducts] = useState([]);
  const [country, setCountry] = useState('AT');
  const [bitcoinMode, setBitcoinMode] = useState(false);
  const [currentBtcRate, setCurrentBtcRate] = useState(null);
  const [isPremium, setIsPremium] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [showScanner, setShowScanner] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [scannedData, setScannedData] = useState(null);
  const [selectedProductId, setSelectedProductId] = useState(null);
  const [manualScannedPrice, setManualScannedPrice] = useState('');
  const [priceInputs, setPriceInputs] = useState({});
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [currentUpdateProduct, setCurrentUpdateProduct] = useState(null);
  const [updateQuantityValue, setUpdateQuantityValue] = useState('');
  const [updateQuantityUnit, setUpdateQuantityUnit] = useState('g');
  const [historySortNewestFirst, setHistorySortNewestFirst] = useState(true);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [detailProduct, setDetailProduct] = useState(null);
  const [viewOnlyMode, setViewOnlyMode] = useState(false); // Track if opened just for viewing
  const [editingHistoryIndex, setEditingHistoryIndex] = useState(null);
  const [editHistoryQuantityValue, setEditHistoryQuantityValue] = useState('');
  const [editHistoryQuantityUnit, setEditHistoryQuantityUnit] = useState('g');
  const [showEditHistoryModal, setShowEditHistoryModal] = useState(false);
  const [historyEditProduct, setHistoryEditProduct] = useState(null); // Track which product we're editing history for
  const [allProductNames, setAllProductNames] = useState([]);
  const [nameSuggestions, setNameSuggestions] = useState([]);
  const [showNameSuggestions, setShowNameSuggestions] = useState(false);
  const [pendingSuggestion, setPendingSuggestion] = useState(null);
  // Helper to format date as DD.MM.YYYY
  const formatDateForDisplay = (isoDate) => {
    if (!isoDate) return '';
    const [year, month, day] = isoDate.split('-');
    return `${day}.${month}.${year}`;
  };
  
  // Helper to get today as DD.MM.YYYY
  const getTodayFormatted = () => {
    const today = new Date();
    const day = String(today.getDate()).padStart(2, '0');
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const year = today.getFullYear();
    return `${day}.${month}.${year}`;
  };
  
  // Single state for displayed date (DD.MM.YYYY format)
  const [addDateFormatted, setAddDateFormatted] = useState(getTodayFormatted());
  const [updateDateFormatted, setUpdateDateFormatted] = useState(getTodayFormatted());
  
  // Convert DD.MM.YYYY to YYYY-MM-DD for storage
  const parseFormattedDate = (formatted) => {
    if (!formatted || !formatted.match(/^\d{2}\.\d{2}\.\d{4}$/)) {
      return new Date().toISOString().split('T')[0]; // Default to today
    }
    const [day, month, year] = formatted.split('.');
    return `${year}-${month}-${day}`;
  };
  
  // Auto-format date input: adds dots automatically as user types
  // 08 → 08. | 0808 → 08.08. | 08082024 → 08.08.2024
  const handleDateInput = (text, setter) => {
    // Remove all non-digits
    const digits = text.replace(/\D/g, '');
    
    // Format with dots
    let formatted = '';
    if (digits.length <= 2) {
      formatted = digits;
    } else if (digits.length <= 4) {
      formatted = `${digits.slice(0, 2)}.${digits.slice(2)}`;
    } else {
      formatted = `${digits.slice(0, 2)}.${digits.slice(2, 4)}.${digits.slice(4, 8)}`;
    }
    
    setter(formatted);
  };
  const [editingProduct, setEditingProduct] = useState(null);
  const [autoWeight, setAutoWeight] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [newProduct, setNewProduct] = useState({
    name: '',
    unit: '',
    frequency: 'monthly',
    price: '',
    weight: '',
    barcode: '',
    expenseType: undefined,
    quantityValue: '',
    quantityUnit: 'g',
    consumptionValue: '',
    consumptionUnit: 'kWh',
  });
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  // Get today's date in YYYY-MM-DD format (local timezone)
  const getTodayString = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const loadData = async () => {
    try {
      const allProds = await getProducts();
      // Filter products by current category
      const categoryProds = allProds.filter(p => p.category === categoryInfo.id);
      setProducts(categoryProds);
      
      // Store all unique product names for autocomplete
      const uniqueNames = [...new Set(allProds.map(p => p.name))].sort();
      setAllProductNames(uniqueNames);
      
      const settings = await getSettings();
      setCountry(settings.country);
      setBitcoinMode(settings.bitcoinStandard || false);
      
      // Check premium status from RevenueCat (not just local settings)
      const premiumStatus = await checkPremiumStatus();
      setIsPremium(premiumStatus);
      console.log('[CategoryDetailScreen] Premium status:', premiumStatus);
      
      // Get current BTC rate for displaying old products without BTC data
      if (settings.bitcoinStandard) {
        try {
          const btcRate = await getBitcoinPrice();
          setCurrentBtcRate(btcRate);
          console.log('Current BTC rate loaded:', btcRate);
        } catch (error) {
          console.warn('Could not load BTC rate:', error);
        }
      }
    } catch (error) {
      console.error('Error loading category products:', error);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [categoryInfo.id])
  );

  // Filter name suggestions based on input
  const filterNameSuggestions = (text) => {
    if (!text || text.length < 2) {
      setNameSuggestions([]);
      setShowNameSuggestions(false);
      return;
    }
    
    const lowerText = text.toLowerCase();
    const filtered = allProductNames
      .filter(name => name.toLowerCase().includes(lowerText) && name.toLowerCase() !== lowerText)
      .slice(0, 5); // Max 5 suggestions
    
    setNameSuggestions(filtered);
    setShowNameSuggestions(filtered.length > 0);
  };

  // Handle name input change
  const handleNameChange = (text) => {
    setNewProduct({ ...newProduct, name: text });
    filterNameSuggestions(text);
  };

  // Select a suggestion - open existing product for editing if found in current category
  const selectNameSuggestion = (name) => {
    setNameSuggestions([]);
    setShowNameSuggestions(false);
    
    // Find product with this name in current category
    const existingProduct = products.find(p => p.name.toLowerCase() === name.toLowerCase());
    
    if (existingProduct) {
      // Close add form and open edit form for existing product
      setShowAddForm(false);
      setTimeout(() => {
        handleEditProduct(existingProduct);
      }, 100);
    } else {
      // Product not in current category - just fill the name
      setNewProduct({ ...newProduct, name: name });
    }
  };

  // Auto-open edit modal when navigating from SearchScreen
  useEffect(() => {
    if (editProductId && products.length > 0) {
      const productToEdit = products.find(p => p.id === editProductId);
      if (productToEdit) {
        handleEditProduct(productToEdit);
        navigation.setParams({ editProductId: undefined });
      }
    }
  }, [editProductId, products]);

  // Auto-open detail modal when navigating from StatisticsScreen/SearchScreen
  useEffect(() => {
    if (viewProductId && products.length > 0) {
      const productToView = products.find(p => p.id === viewProductId);
      if (productToView) {
        setDetailProduct(productToView);
        setShowDetailModal(true);
        setViewOnlyMode(true); // Mark that we opened just for viewing
        navigation.setParams({ viewProductId: undefined });
      }
    }
  }, [viewProductId, products]);

  // Listen for product refresh events (e.g., after CSV import)
  useEffect(() => {
    const unsubscribe = onProductsRefresh(() => {
      loadData();
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (newProduct.name && newProduct.weight === '') {
      const suggested = suggestWeight(newProduct.name, categoryInfo.id, newProduct.expenseType);
      setNewProduct(prev => ({ ...prev, weight: suggested.toString() }));
    }
  }, [newProduct.name, categoryInfo.id, newProduct.expenseType]);

  const convertToMonthlyPrice = (price, frequency) => {
    switch (frequency) {
      case 'quarterly':
        return price / 3;
      case 'yearly':
        return price / 12;
      case 'monthly':
      default:
        return price;
    }
  };

  // Format price: EUR or Sats depending on Bitcoin mode
  const formatPrice = (eurPrice, product) => {
    if (!bitcoinMode) {
      // Bitcoin mode OFF: Show in EUR
      return `${eurPrice.toFixed(2)}€`;
    }
    
    // Bitcoin mode ON: Show in Sats
    try {
      // Use product's BTC rate if available, otherwise use current BTC rate
      const btcRate = product?.btcRateAtCurrent || currentBtcRate;
      
      if (!btcRate) {
        console.warn('No BTC rate available, showing EUR');
        return `${eurPrice.toFixed(2)}€`;
      }
      
      const sats = eurToSats(eurPrice, btcRate);
      return formatSats(sats);
    } catch (error) {
      console.warn('Error converting to sats, showing EUR:', error);
      return `${eurPrice.toFixed(2)}€`;
    }
  };

  // Parse price input: supports absolute ("55"), differential ("+10", "-5")
  const parsePriceInput = (input, currentPrice) => {
    if (!input || typeof input !== 'string') {
      return { valid: false, error: 'Keine Eingabe' };
    }

    const trimmed = input.trim().replace(',', '.');
    
    // Check for differential input (+/-)
    const isDifferential = /^[+-]/.test(trimmed);
    
    // Strict validation: must be a valid number with optional +/- prefix
    const validNumberPattern = /^[+-]?\d+(\.\d+)?$/;
    if (!validNumberPattern.test(trimmed)) {
      return { 
        valid: false, 
        error: 'Ungültige Eingabe. Nutze nur Zahlen (z.B. 55, +10, -5)'
      };
    }
    
    if (isDifferential) {
      // Parse as differential
      const delta = parseFloat(trimmed);
      if (isNaN(delta)) {
        return { valid: false, error: 'Ungültige Differenz (z.B. +10 oder -5)' };
      }
      
      const newPrice = currentPrice + delta;
      
      if (newPrice <= 0) {
        return { valid: false, error: `Ergebnis wäre ${newPrice.toFixed(2)}€ - Preis muss positiv bleiben` };
      }
      
      return { 
        valid: true, 
        price: newPrice, 
        isDifferential: true,
        delta,
        rawInput: input.trim()
      };
    } else {
      // Parse as absolute price
      const price = parseFloat(trimmed);
      if (isNaN(price) || price <= 0) {
        return { valid: false, error: 'Bitte gib einen gültigen Preis ein (z.B. 55 oder +10)' };
      }
      
      return { 
        valid: true, 
        price, 
        isDifferential: false,
        rawInput: input.trim()
      };
    }
  };

  const handleAddProduct = async () => {
    if (isSubmitting) return;
    
    if (!newProduct.name || !newProduct.price || (autoWeight === false && !newProduct.weight)) {
      Alert.alert('Fehler', 'Bitte fülle alle erforderlichen Felder aus');
      return;
    }
    
    // FEATURE 3: Menge+Einheit Pflicht für Lebensmittel & Gesundheit
    if ((categoryInfo.id === 'lebensmittel' || categoryInfo.id === 'gesundheit') && !newProduct.quantityValue) {
      Alert.alert('Fehler', `Bitte gib die Menge ein (z.B. 500 ${newProduct.quantityUnit})`);
      return;
    }
    

    const price = parseFloat(newProduct.price.replace(',', '.'));
    const weight = autoWeight ? 1 : parseFloat(newProduct.weight.replace(',', '.'));
    
    if (isNaN(price) || price <= 0) {
      Alert.alert('Fehler', 'Bitte gib einen gültigen Preis ein');
      return;
    }
    
    if (isNaN(weight) || weight <= 0 || weight > 100) {
      Alert.alert('Fehler', 'Bitte gib eine gültige Gewichtung (1-100%) ein');
      return;
    }

    setIsSubmitting(true);

    try {
      const monthlyPrice = convertToMonthlyPrice(price, newProduct.frequency);

      // Validate quantity input for Lebensmittel
      // IMPORTANT: Calculate pricePerUnit from monthlyPrice, not raw price!
      let quantityValue = null;
      let quantityUnit = null;
      let pricePerUnit = null;
      
      if (categoryInfo.id === 'lebensmittel' && newProduct.quantityValue) {
        const qty = parseFloat(newProduct.quantityValue.replace(',', '.'));
        if (isNaN(qty) || qty <= 0) {
          Alert.alert('Fehler', 'Bitte gib eine gültige Menge ein');
          setIsSubmitting(false);
          return;
        }
        quantityValue = qty;
        quantityUnit = newProduct.quantityUnit;
        pricePerUnit = calculatePricePerUnit(monthlyPrice, quantityValue, quantityUnit);
      }

      // Validate consumption input for Wohnen/Mobilität with expenseType
      let consumptionValue = null;
      let consumptionUnit = null;
      let pricePerConsumption = null;
      
      if (newProduct.expenseType && newProduct.consumptionValue) {
        const consumption = parseFloat(newProduct.consumptionValue.replace(',', '.'));
        if (!isNaN(consumption) && consumption > 0) {
          consumptionValue = consumption;
          consumptionUnit = newProduct.consumptionUnit;
          pricePerConsumption = monthlyPrice / consumption;
        }
      }

      // Get current Bitcoin price for tracking
      let btcRate = null;
      try {
        btcRate = await getBitcoinPrice();
      } catch (error) {
        console.warn('Could not fetch Bitcoin price, continuing without BTC rate:', error);
      }

      const historyEntry = { 
        price: monthlyPrice, 
        date: `${parseFormattedDate(addDateFormatted)}T12:00:00.000Z`,
        ...(quantityValue && { quantityValue, quantityUnit, pricePerUnit }),
        ...(consumptionValue && { consumptionValue, consumptionUnit, pricePerConsumption }),
        ...(btcRate && { btcRate: btcRate }),  // Store BTC rate for EUR vs BTC charts
      };

      const product = {
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        name: newProduct.name,
        category: categoryInfo.id,
        ...(newProduct.expenseType && { expenseType: newProduct.expenseType }),
        unit: newProduct.unit,
        frequency: newProduct.frequency,  // Store billing frequency for correct normalization
        startPrice: monthlyPrice,
        currentPrice: monthlyPrice,
        weight,
        history: [historyEntry],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        ...(newProduct.barcode && { barcode: newProduct.barcode }),
        ...(btcRate && { btcRateAtStart: btcRate, btcRateAtCurrent: btcRate }),
        ...(quantityValue && { quantityValue, quantityUnit, pricePerUnit }),
        ...(consumptionValue && { consumptionValue, consumptionUnit, pricePerConsumption }),
      };

      await addProduct(product);
      
      setNewProduct({ 
        name: '', 
        unit: '', 
        frequency: 'monthly', 
        price: '', 
        weight: '', 
        barcode: '',
        expenseType: undefined,
        quantityValue: '',
        quantityUnit: 'g',
        consumptionValue: '',
        consumptionUnit: 'kWh',
      });
      setAddDateFormatted(getTodayFormatted());
      setShowAddForm(false);
      await loadData();
    } catch (error) {
      console.error('Error adding product:', error);
      Alert.alert('Fehler', 'Ausgabe konnte nicht hinzugefügt werden');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdatePrice = async (product, newPriceInput) => {
    const parseResult = parsePriceInput(newPriceInput, product.currentPrice);
    
    if (!parseResult.valid) {
      Alert.alert('Fehler', parseResult.error);
      return;
    }

    const { price, isDifferential, delta } = parseResult;
    
    // ALWAYS open modal to allow date selection for all products
    setCurrentUpdateProduct({ ...product, newPrice: price, isDifferential, delta });
    setUpdateQuantityValue(product.quantityValue?.toString() || '');
    setUpdateQuantityUnit(product.quantityUnit || 'g');
    setUpdateDateFormatted(getTodayFormatted());
    setShowUpdateModal(true);
  };
  
  const confirmPriceUpdate = async (product, price, isDifferential, delta, quantityValue, quantityUnit) => {
    const newUpdateCount = (product.updateCount || 0) + 1;
    
    // CRITICAL: Normalize price to monthly basis for consistency
    // - For differentials: price is already monthly (currentPrice + delta), no conversion needed
    // - For absolutes: price is user input in product's frequency, must convert to monthly
    const monthlyPrice = isDifferential ? price : convertToMonthlyPrice(price, product.frequency);
    
    // Get current Bitcoin price for tracking
    let btcRate = null;
    try {
      btcRate = await getBitcoinPrice();
    } catch (error) {
      console.warn('Could not fetch Bitcoin price, continuing without BTC rate:', error);
    }
    
    // Calculate pricePerUnit from monthly-normalized price
    let pricePerUnit = null;
    if (quantityValue && quantityUnit) {
      pricePerUnit = calculatePricePerUnit(monthlyPrice, quantityValue, quantityUnit);
    }
    
    // Detect shrinkflation using monthly-normalized prices
    let shrinkflationDetected = false;
    if (product.quantityValue && quantityValue && quantityUnit) {
      const shrinkResult = detectShrinkflation(
        product.currentPrice,  // Already monthly-normalized
        product.quantityValue,
        product.quantityUnit,
        monthlyPrice,          // Use monthly-normalized price
        quantityValue,
        quantityUnit
      );
      shrinkflationDetected = shrinkResult.isShrinkflation;
      
      if (shrinkflationDetected) {
        const { baseUnit } = normalizeQuantity(quantityValue, quantityUnit);
        Alert.alert(
          '⚠️ Shrinkflation erkannt!',
          `${product.name}\n\n` +
          `Alte Menge: ${product.quantityValue} ${product.quantityUnit}\n` +
          `Neue Menge: ${quantityValue} ${quantityUnit}\n\n` +
          `Versteckte Inflation: ${shrinkResult.hiddenInflation.toFixed(1)}%\n\n` +
          `${formatPricePerUnit(product.pricePerUnit, baseUnit)} → ${formatPricePerUnit(pricePerUnit, baseUnit)}`,
          [{ text: 'Verstanden' }]
        );
      }
    }
    
    // Use the user-selected date for history entry, not today
    const historyDate = `${parseFormattedDate(updateDateFormatted)}T12:00:00.000Z`;
    
    // Create new history entry
    const newHistoryEntry = { 
      price: monthlyPrice,  // Store monthly-normalized price in history
      date: historyDate,    // Use user-selected date
      ...(quantityValue && { quantityValue, quantityUnit, pricePerUnit }),
      ...(btcRate && { btcRate: btcRate })  // Store BTC rate for EUR vs BTC charts
    };
    
    // Add to history and sort by date (oldest first)
    const updatedHistory = [...product.history, newHistoryEntry]
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    
    // Determine actual start and current prices based on chronological order
    const oldestEntry = updatedHistory[0];
    const newestEntry = updatedHistory[updatedHistory.length - 1];
    
    const updated = {
      ...product,
      startPrice: oldestEntry.price,  // Earliest price is startPrice
      currentPrice: newestEntry.price,  // Latest price is currentPrice
      history: updatedHistory,
      updatedAt: new Date().toISOString(),
      updateCount: newUpdateCount,
      ...(newestEntry.btcRateAtCurrent && { btcRateAtCurrent: newestEntry.btcRateAtCurrent }),
      ...(newestEntry.quantityValue && { 
        quantityValue: newestEntry.quantityValue, 
        quantityUnit: newestEntry.quantityUnit, 
        pricePerUnit: newestEntry.pricePerUnit 
      })
    };

    try {
      await updateProduct(updated);
      setPriceInputs({ ...priceInputs, [product.id]: '' });
      setShowUpdateModal(false);
      setCurrentUpdateProduct(null);
      
      const recalcResult = await checkAndRecalculateWeights();
      
      await loadData();
      
      if (recalcResult.recalculated && recalcResult.changes.length > 0) {
        const topChange = recalcResult.changes[0];
        Alert.alert(
          'Gewichtungen aktualisiert!',
          `Basierend auf deinen letzten 10 Updates haben wir die Gewichtungen angepasst.\n\n${topChange.productName}: ${topChange.oldWeight}% → ${topChange.newWeight}%`,
          [{ text: 'Super!' }]
        );
      } else if (!shrinkflationDetected) {
        // Only show success message if shrinkflation wasn't detected (to avoid double alerts)
        const tempProduct = { ...updated, btcRateAtCurrent: btcRate || product.btcRateAtCurrent };
        const formattedNewPrice = formatPrice(monthlyPrice, tempProduct);
        const formattedOldPrice = formatPrice(product.currentPrice, product);
        
        const message = isDifferential 
          ? `Preis für ${product.name} ${delta > 0 ? 'erhöht' : 'gesenkt'} (${formattedOldPrice} → ${formattedNewPrice})`
          : `Preis für ${product.name} aktualisiert auf ${formattedNewPrice}`;
        Alert.alert('Erfolg', message);
      }
    } catch (error) {
      console.error('Error updating product:', error);
      Alert.alert('Fehler', 'Preis konnte nicht aktualisiert werden');
    }
  };

  // Convert monthly price back to original frequency for display
  const convertFromMonthlyPrice = (monthlyPrice, frequency) => {
    switch (frequency) {
      case 'quarterly':
        return monthlyPrice * 3;
      case 'yearly':
        return monthlyPrice * 12;
      case 'monthly':
      default:
        return monthlyPrice;
    }
  };

  // FEATURE 1: Edit Product
  const handleEditProduct = (product) => {
    setEditingProduct(product);
    // Convert monthly price back to original frequency and round to 2 decimal places
    const frequency = product.frequency || 'monthly';
    const originalPrice = convertFromMonthlyPrice(product.startPrice, frequency);
    const displayPrice = parseFloat(originalPrice).toFixed(2);
    setNewProduct({
      name: product.name,
      unit: product.unit || '',
      frequency: frequency,
      price: displayPrice,
      weight: product.weight.toString(),
      barcode: product.barcode || '',
      expenseType: product.expenseType,
      quantityValue: product.quantityValue?.toString() || '',
      quantityUnit: product.quantityUnit || 'g',
      consumptionValue: product.consumptionValue?.toString() || '',
      consumptionUnit: product.consumptionUnit || 'kWh',
    });
    setAutoWeight(false);
    setShowAddForm(true);
  };

  const handleSaveEditProduct = async () => {
    if (!editingProduct) return;
    
    try {
      const inputPrice = parseFloat(newProduct.price.replace(',', '.'));
      const weight = parseFloat(newProduct.weight.replace(',', '.'));
      
      if (isNaN(inputPrice) || inputPrice <= 0 || isNaN(weight) || weight <= 0) {
        Alert.alert('Fehler', 'Ungültige Werte');
        return;
      }
      
      // Convert input price to monthly (input is in the NEW frequency format)
      const frequency = newProduct.frequency || 'monthly';
      const monthlyPrice = convertToMonthlyPrice(inputPrice, frequency);
      
      // Check if price changed (compare monthly prices)
      const priceChanged = Math.abs(monthlyPrice - editingProduct.startPrice) > 0.001;
      
      // Use the user-selected date for history entry
      const historyDate = `${parseFormattedDate(addDateFormatted)}T12:00:00.000Z`;
      
      // IMPORTANT: Always preserve the edited history (user may have added quantity data to old entries)
      let updatedHistory = editingProduct.history || [];
      
      // If price changed, add a new history entry
      if (priceChanged) {
        updatedHistory = [
          ...updatedHistory,
          {
            date: historyDate,
            price: monthlyPrice,
          }
        ];
      }
      
      const updated = {
        ...editingProduct,
        name: newProduct.name,
        unit: newProduct.unit,
        weight,
        barcode: newProduct.barcode,
        frequency: newProduct.frequency,
        startPrice: monthlyPrice,
        history: updatedHistory,
        ...(priceChanged && { currentPrice: monthlyPrice }),
        ...(categoryInfo.id === 'lebensmittel' && newProduct.quantityValue && {
          quantityValue: parseFloat(newProduct.quantityValue.replace(',', '.')),
          quantityUnit: newProduct.quantityUnit,
        }),
      };
      
      await updateProduct(updated);
      setEditingProduct(null);
      setNewProduct({
        name: '', unit: '', frequency: 'monthly', price: '', weight: '',
        barcode: '', expenseType: undefined, quantityValue: '', quantityUnit: 'g',
        consumptionValue: '', consumptionUnit: 'kWh',
      });
      setShowAddForm(false);
      await loadData();
      Alert.alert('Erfolg', 'Ausgabe aktualisiert');
    } catch (error) {
      Alert.alert('Fehler', 'Ausgabe konnte nicht aktualisiert werden');
    }
  };

  const handleDeleteProduct = (product) => {
    Alert.alert(
      'Ausgabe löschen',
      `Möchtest du "${product.name}" wirklich löschen?`,
      [
        { text: 'Abbrechen', style: 'cancel' },
        {
          text: 'Löschen',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteProduct(product.id);
              await loadData();
            } catch (error) {
              console.error('Error deleting product:', error);
              Alert.alert('Fehler', 'Ausgabe konnte nicht gelöscht werden');
            }
          },
        },
      ]
    );
  };

  const handleOpenDetail = (product) => {
    setDetailProduct(product);
    setShowDetailModal(true);
  };

  // Use centralized inflation calculation that respects unit pricing for Lebensmittel
  const calculateInflation = (product) => {
    return calculateProductInflation(product);
  };

  const handleProductScanned = (data) => {
    setShowScanner(false);
    
    // If product was found in local database by barcode, open it for editing directly
    if (data.existingProduct) {
      handleEditProduct(data.existingProduct);
      return;
    }
    
    setScannedData(data);
    
    // Set first product as default selection
    if (products.length > 0) {
      setSelectedProductId(products[0].id);
    }
    
    setShowAssignModal(true);
  };
  
  const handleAssignToExisting = async () => {
    if (!selectedProductId || !scannedData) return;
    
    const product = products.find(p => p.id === selectedProductId);
    if (!product) return;
    
    // Use manual price if available, otherwise use scanned price
    const priceToUse = manualScannedPrice || scannedData.price?.toString() || '';
    
    if (!priceToUse) {
      Alert.alert('Fehler', 'Bitte gib einen Preis ein');
      return;
    }
    
    try {
      const price = parseFloat(priceToUse.replace(',', '.'));
      
      if (isNaN(price) || price <= 0) {
        Alert.alert('Fehler', 'Ungültiger Preis');
        return;
      }
      
      // Update product with scanned data (name, unit) and new price
      const updated = {
        ...product,
        name: scannedData.name || product.name, // Use scanned name if available
        unit: scannedData.quantityValue && scannedData.quantityUnit 
          ? `${scannedData.quantityValue}${scannedData.quantityUnit}` 
          : product.unit, // Use scanned unit if available
        currentPrice: price,
        history: [
          ...(product.history || []),
          {
            date: new Date().toISOString(),
            price: price,
          }
        ],
        ...(scannedData.barcode && { barcode: scannedData.barcode }),
        ...(categoryInfo.id === 'lebensmittel' && scannedData.quantityValue && {
          quantityValue: parseFloat(scannedData.quantityValue),
          quantityUnit: scannedData.quantityUnit,
        }),
      };
      
      await updateProduct(updated);
      await loadData();
      Alert.alert('Erfolg', `Artikel "${scannedData.name || product.name}" aktualisiert`);
      
      setShowAssignModal(false);
      setScannedData(null);
      setSelectedProductId(null);
      setManualScannedPrice('');
    } catch (error) {
      console.error('Error updating product:', error);
      Alert.alert('Fehler', 'Produkt konnte nicht aktualisiert werden');
    }
  };
  
  const handleCreateNew = () => {
    if (!scannedData) return;
    
    const suggestedWeight = suggestWeight(scannedData.name || '', categoryInfo.id);
    
    setNewProduct({
      name: scannedData.name || '',
      unit: 'Monat',
      frequency: 'monthly',
      price: scannedData.price?.toString() ?? '',
      weight: suggestedWeight.toString(),
      barcode: scannedData.barcode || '',
    });
    
    setShowAssignModal(false);
    setShowAddForm(true);
  };
  
  const handleCloseScan = () => {
    setShowScanner(false);
  };
  
  const handleOpenScan = () => {
    setShowAddForm(false);
    setTimeout(() => {
      setShowScanner(true);
    }, 100);
  };

  const showBarcodeScanner = categoryInfo?.id === 'lebensmittel';

  return (
    <ScrollView style={[styles.container, isDark && styles.containerDark]}>
      <View style={styles.header}>
        <View style={[styles.categoryIconContainer, { backgroundColor: categoryInfo.color + '20' }]}>
          <Ionicons 
            name={categoryInfo.iconName} 
            size={40} 
            color={categoryInfo.color} 
          />
        </View>
        <Text style={[styles.categoryTitle, isDark && styles.textDark]}>
          {categoryInfo.name}
        </Text>
      </View>

      <View style={styles.buttonContainer}>
        <TouchableOpacity 
          style={[styles.addButton, { backgroundColor: categoryInfo.color }]}
          onPress={() => setShowAddForm(true)}
        >
          <Text style={styles.addButtonText}>Ausgabe hinzufügen</Text>
        </TouchableOpacity>
        
        {showBarcodeScanner && (
          <TouchableOpacity 
            style={[styles.scanButton, !isPremium && styles.scanButtonLocked]}
            onPress={() => {
              if (!isPremium) {
                if (isFreePremiumPeriod()) {
                  Alert.alert(
                    'Premium-Feature',
                    'Der Barcode Scanner ist ein Premium-Feature.\n\nAktiviere Premium in den Einstellungen, um kostenlosen Zugriff zu erhalten!',
                    [
                      { text: 'Abbrechen', style: 'cancel' },
                      { text: 'Zu Einstellungen', onPress: () => navigation.navigate('Settings') }
                    ]
                  );
                } else {
                  navigation.navigate('Premium');
                }
              } else {
                handleOpenScan();
              }
            }}
          >
            <Ionicons 
              name={isPremium ? "barcode-outline" : "lock-closed"} 
              size={16} 
              color={isPremium ? "#666" : "#999"} 
            />
            <Text style={[styles.scanButtonText, !isPremium && styles.scanButtonTextLocked]}>
              Barcode {!isPremium && ''}
            </Text>
          </TouchableOpacity>
        )}

        {products.length === 0 && (
          <Text style={[styles.hintText, isDark && styles.textDark]}>
            Füge deine erste Ausgabe in dieser Kategorie hinzu
          </Text>
        )}
      </View>

      <View style={styles.productsList}>
        {products.map(product => (
          <TouchableOpacity 
            key={product.id} 
            style={[styles.productCard, isDark && styles.productCardDark]}
            onPress={() => handleOpenDetail(product)}
            activeOpacity={0.7}
          >
            <View style={styles.productHeader}>
              <Text style={[styles.productName, isDark && styles.textDark]} numberOfLines={1}>{product.name}</Text>
              <Ionicons name="chevron-forward" size={20} color={isDark ? '#666' : '#999'} />
            </View>
            <Text style={[styles.productDetails, isDark && styles.textDark]}>
              {product.expenseType ? `${EXPENSE_TYPES.find(e => e.id === product.expenseType)?.name || product.expenseType} • ` : ''}{product.unit && product.unit !== 'Monat' ? `${product.unit} • ` : ''}Gewichtung: {product.weight}%
            </Text>
            {bitcoinMode ? (
              <View style={styles.priceColumn}>
                <Text style={[styles.priceLabel, isDark && styles.textDark]}>
                  Start: {formatPrice(product.startPrice, { btcRateAtCurrent: product.btcRateAtStart })}
                </Text>
                <Text style={[styles.priceLabel, isDark && styles.textDark]}>
                  Letzter: {formatPrice(product.currentPrice, product)}
                </Text>
              </View>
            ) : (
              <View style={styles.priceRow}>
                <Text style={[styles.priceLabel, isDark && styles.textDark]}>
                  Start: {formatPrice(product.startPrice, { btcRateAtCurrent: product.btcRateAtStart })}
                </Text>
                <Text style={[styles.priceLabel, isDark && styles.textDark]}>
                  Letzter: {formatPrice(product.currentPrice, product)}
                </Text>
              </View>
            )}
            <View style={styles.priceUpdateContainer}>
              <View style={styles.priceInputRow}>
                <TextInput
                  style={[styles.priceInput, isDark && styles.inputDark]}
                  placeholder={bitcoinMode ? "Neuer Preis in EUR..." : "Neuer Preis..."}
                  placeholderTextColor={isDark ? '#666' : '#999'}
                  keyboardType="decimal-pad"
                  value={priceInputs[product.id] || ''}
                  onChangeText={(text) => setPriceInputs({ ...priceInputs, [product.id]: text })}
                  returnKeyType="done"
                  onSubmitEditing={() => Keyboard.dismiss()}
                />
                <TouchableOpacity
                  style={styles.confirmButton}
                  onPress={() => handleUpdatePrice(product, priceInputs[product.id])}
                >
                  <Text style={styles.confirmButtonText}>✓</Text>
                </TouchableOpacity>
              </View>
            </View>
          </TouchableOpacity>
        ))}
      </View>

      <Modal visible={showAddForm} animationType="slide" transparent={true}>
        <KeyboardAvoidingView 
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={{ flex: 1 }}
        >
          <View style={styles.modalContainer}>
            <View style={[styles.modalContent, isDark && styles.modalContentDark]}>
              <Text style={[styles.modalTitle, isDark && styles.textDark]}>{editingProduct ? 'Ausgabe bearbeiten' : 'Neue Ausgabe'}</Text>
              
              <ScrollView 
                style={styles.modalScrollView} 
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
              >
            <Text style={[styles.label, isDark && styles.textDark]}>Name</Text>
            <View style={{ position: 'relative', zIndex: 1000 }}>
              <TextInput
                style={[styles.input, isDark && styles.inputDark]}
                placeholder={
                  categoryInfo.id === 'wohnen' ? 'z.B. Miete, Strom, Wasser...' :
                  categoryInfo.id === 'lebensmittel' ? 'z.B. Milch, Brot...' :
                  categoryInfo.id === 'mobilitaet' ? 'z.B. Benzin, Öffi-Ticket...' :
                  categoryInfo.id === 'versicherungen' ? 'z.B. Krankenversicherung, KFZ...' :
                  categoryInfo.id === 'freizeit' ? 'z.B. Fitness, Netflix...' :
                  categoryInfo.id === 'gesundheit' ? 'z.B. Medikamente, Arzt...' :
                  'z.B. Kleidung, Handy...'
                }
                placeholderTextColor={isDark ? '#666' : '#999'}
                value={newProduct.name}
                onChangeText={handleNameChange}
                returnKeyType="done"
                onSubmitEditing={() => {
                  setShowNameSuggestions(false);
                  Keyboard.dismiss();
                }}
              />
{showNameSuggestions && nameSuggestions.length > 0 && (
                <View style={[
                  styles.suggestionsContainer,
                  isDark && styles.suggestionsContainerDark
                ]}>
                  {nameSuggestions.map((suggestion, index) => (
                    <TouchableOpacity
                      key={index}
                      activeOpacity={0.7}
                      style={[
                        styles.suggestionItem,
                        isDark && styles.suggestionItemDark,
                        index < nameSuggestions.length - 1 && styles.suggestionBorder
                      ]}
                      onPress={() => {
                        Keyboard.dismiss();
                        selectNameSuggestion(suggestion);
                      }}
                    >
                      <Ionicons name="time-outline" size={16} color={isDark ? '#888' : '#666'} style={{ marginRight: 8 }} />
                      <Text style={[styles.suggestionText, isDark && styles.textDark]}>{suggestion}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>
            
            {(categoryInfo.id === 'wohnen' || categoryInfo.id === 'mobilitaet') && (
              <>
                <Text style={[styles.label, isDark && styles.textDark]}>
                  {categoryInfo.id === 'wohnen' ? 'Ausgabentyp (optional)' : 'Kraftstoffart (optional)'}
                </Text>
                <View style={styles.energyTypeContainer}>
                  {EXPENSE_TYPES
                    .filter(type => type.category === categoryInfo.id)
                    .map((expType) => (
                    <TouchableOpacity
                      key={expType.id}
                      style={[
                        styles.energyTypeButton,
                        isDark && styles.energyTypeButtonDark,
                        newProduct.expenseType === expType.id && styles.energyTypeButtonActive,
                        newProduct.expenseType === expType.id && { backgroundColor: categoryInfo.color }
                      ]}
                      onPress={() => {
                        const newExpenseType = newProduct.expenseType === expType.id ? undefined : expType.id;
                        const allExpenseTypeNames = EXPENSE_TYPES.map(t => t.name);
                        const isNameAnExpenseType = allExpenseTypeNames.includes(newProduct.name.trim());
                        const shouldAutoFillName = !newProduct.name.trim() || isNameAnExpenseType;
                        setNewProduct({ 
                          ...newProduct, 
                          name: shouldAutoFillName ? (newExpenseType ? expType.name : '') : newProduct.name,
                          expenseType: newExpenseType, 
                          weight: newExpenseType ? EXPENSE_TYPE_WEIGHTS[newExpenseType].toString() : newProduct.weight,
                          consumptionUnit: newExpenseType ? expType.unit : newProduct.consumptionUnit
                        });
                      }}
                    >
                      <Text style={[
                        styles.energyTypeButtonText,
                        isDark && styles.energyTypeButtonTextDark,
                        newProduct.expenseType === expType.id && styles.energyTypeButtonTextActive
                      ]}>
                        {expType.name}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
                
                {newProduct.expenseType && (
                  <>
                    <Text style={[styles.label, isDark && styles.textDark, { marginTop: 12 }]}>
                      Verbrauch (optional)
                      <Text style={styles.conversionHint}> • Für Preis pro {EXPENSE_TYPES.find(t => t.id === newProduct.expenseType)?.unit || 'Einheit'}</Text>
                    </Text>
                    
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                      <TextInput
                        style={[styles.input, isDark && styles.inputDark, { flex: 1 }]}
                        placeholder={`z.B. ${newProduct.expenseType === 'strom' ? '3500' : newProduct.expenseType === 'wasser' ? '120' : '50'}`}
                        placeholderTextColor={isDark ? '#666' : '#999'}
                        keyboardType="decimal-pad"
                        value={newProduct.consumptionValue}
                        onChangeText={(text) => setNewProduct({ ...newProduct, consumptionValue: text })}
                        returnKeyType="done"
                        onSubmitEditing={() => Keyboard.dismiss()}
                      />
                      <Text style={[styles.consumptionUnitLabel, isDark && styles.textDark]}>
                        {EXPENSE_TYPES.find(t => t.id === newProduct.expenseType)?.unit || 'Einheit'}
                      </Text>
                    </View>
                    
                    {newProduct.price && newProduct.consumptionValue && (
                      <View style={[styles.pricePerUnitPreview, isDark && styles.pricePerUnitPreviewDark]}>
                        <Text style={[styles.pricePerUnitText, isDark && styles.textDark]}>
                          = {(parseFloat(newProduct.price.replace(',', '.')) / parseFloat(newProduct.consumptionValue.replace(',', '.'))).toFixed(4).replace('.', ',')} €/{EXPENSE_TYPES.find(t => t.id === newProduct.expenseType)?.unit}
                        </Text>
                      </View>
                    )}
                  </>
                )}
                
                {categoryInfo.id === 'wohnen' && newProduct.expenseType && ['strom', 'gas', 'fernwaerme'].includes(newProduct.expenseType) && (
                  <View style={[styles.energyInfoBox, isDark && styles.energyInfoBoxDark]}>
                    <View style={styles.energyInfoHeader}>
                      <Ionicons name="information-circle" size={20} color={categoryInfo.color} />
                      <Text style={[styles.energyInfoTitle, isDark && styles.textDark]}>Vorauszahlungen & Abrechnung</Text>
                    </View>
                    <Text style={[styles.energyInfoText, isDark && styles.textDark]}>
                      Trage monatlich deine Vorauszahlung ein. Bei der Jahresabrechnung trage nur die Differenz als Preis-Update ein.
                    </Text>
                    <Text style={[styles.energyInfoExample, isDark && styles.textDark]}>
                      Beispiel: 50€ x 12 = 600€. Abrechnung 700€ → Differenz +100€ eintragen
                    </Text>
                  </View>
                )}
              </>
            )}
            
            {categoryInfo.id !== 'lebensmittel' && categoryInfo.id !== 'gesundheit' && (
              <>
                <Text style={[styles.label, isDark && styles.textDark]}>Zahlungsfrequenz</Text>
                <View style={styles.frequencyContainer}>
                  <TouchableOpacity
                    style={[
                      styles.frequencyButton,
                      newProduct.frequency === 'monthly' && styles.frequencyButtonActive,
                      newProduct.frequency === 'monthly' && { backgroundColor: categoryInfo.color }
                    ]}
                    onPress={() => setNewProduct({ ...newProduct, frequency: 'monthly' })}
                  >
                    <Text style={[
                      styles.frequencyButtonText,
                      newProduct.frequency === 'monthly' && styles.frequencyButtonTextActive
                    ]}>
                      Monatlich
                    </Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity
                    style={[
                      styles.frequencyButton,
                      newProduct.frequency === 'quarterly' && styles.frequencyButtonActive,
                      newProduct.frequency === 'quarterly' && { backgroundColor: categoryInfo.color }
                    ]}
                    onPress={() => setNewProduct({ ...newProduct, frequency: 'quarterly' })}
                  >
                    <Text style={[
                      styles.frequencyButtonText,
                      newProduct.frequency === 'quarterly' && styles.frequencyButtonTextActive
                    ]}>
                      Vierteljährlich
                    </Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity
                    style={[
                      styles.frequencyButton,
                      newProduct.frequency === 'yearly' && styles.frequencyButtonActive,
                      newProduct.frequency === 'yearly' && { backgroundColor: categoryInfo.color }
                    ]}
                    onPress={() => setNewProduct({ ...newProduct, frequency: 'yearly' })}
                  >
                    <Text style={[
                      styles.frequencyButtonText,
                      newProduct.frequency === 'yearly' && styles.frequencyButtonTextActive
                    ]}>
                      Jährlich
                    </Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
            
            <Text style={[styles.label, isDark && styles.textDark]}>
              Preis (€)
              {categoryInfo.id !== 'lebensmittel' && categoryInfo.id !== 'gesundheit' && newProduct.frequency !== 'monthly' && (
                <Text style={styles.conversionHint}>
                  {' '}• Wird automatisch auf Monat umgerechnet
                </Text>
              )}
            </Text>
            <TextInput
              style={[styles.input, isDark && styles.inputDark]}
              placeholder={
                categoryInfo.id === 'lebensmittel' || categoryInfo.id === 'gesundheit' ? 'z.B. 15' :
                newProduct.frequency === 'monthly' ? 'z.B. 50' :
                newProduct.frequency === 'quarterly' ? 'z.B. 150 (→ 50/Monat)' :
                'z.B. 600 (→ 50/Monat)'
              }
              placeholderTextColor={isDark ? '#666' : '#999'}
              keyboardType="decimal-pad"
              value={newProduct.price}
              onChangeText={(text) => setNewProduct({ ...newProduct, price: text })}
              returnKeyType="done"
              onSubmitEditing={() => Keyboard.dismiss()}
            />
            
            {categoryInfo.id === 'lebensmittel' && (
              <>
                <Text style={[styles.label, isDark && styles.textDark, { marginTop: 12 }]}>
                  Menge & Einheit (optional)
                  <Text style={styles.conversionHint}> • Für Shrinkflation-Erkennung</Text>
                </Text>
                
                <TextInput
                  style={[styles.input, isDark && styles.inputDark, { marginTop: 8 }]}
                  placeholder="z.B. 500"
                  placeholderTextColor={isDark ? '#666' : '#999'}
                  keyboardType="decimal-pad"
                  value={newProduct.quantityValue}
                  onChangeText={(text) => setNewProduct({ ...newProduct, quantityValue: text })}
                  returnKeyType="done"
                  onSubmitEditing={() => Keyboard.dismiss()}
                />
                
                <View style={styles.unitChipContainer}>
                  {QUANTITY_UNITS.map(unit => (
                    <TouchableOpacity
                      key={unit.value}
                      style={[
                        styles.unitChip,
                        isDark && styles.unitChipDark,
                        newProduct.quantityUnit === unit.value && styles.unitChipActive,
                        newProduct.quantityUnit === unit.value && { backgroundColor: categoryInfo.color }
                      ]}
                      onPress={() => setNewProduct({ ...newProduct, quantityUnit: unit.value })}
                    >
                      <Text style={[
                        styles.unitChipText,
                        isDark && newProduct.quantityUnit !== unit.value && { color: '#999' },
                        newProduct.quantityUnit === unit.value && styles.unitChipTextActive
                      ]}>
                        {unit.value}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
                
                {newProduct.price && newProduct.quantityValue && (
                  <Text style={[styles.pricePerUnitHint, isDark && styles.textDark]}>
                    ≈ {(() => {
                      try {
                        const price = parseFloat(newProduct.price.replace(',', '.'));
                        const qty = parseFloat(newProduct.quantityValue.replace(',', '.'));
                        if (!isNaN(price) && !isNaN(qty) && qty > 0) {
                          // Calculate from monthly-normalized price for consistency
                          const monthlyPrice = convertToMonthlyPrice(price, newProduct.frequency);
                          const ppu = calculatePricePerUnit(monthlyPrice, qty, newProduct.quantityUnit);
                          const { baseUnit } = normalizeQuantity(qty, newProduct.quantityUnit);
                          return formatPricePerUnit(ppu, baseUnit);
                        }
                        return '--';
                      } catch {
                        return '--';
                      }
                    })()}
                  </Text>
                )}
              </>
            )}
            
            {/* BARCODE SCAN BUTTON - Only when editing Lebensmittel with Premium */}
            {editingProduct && categoryInfo.id === 'lebensmittel' && isPremium && (
              <>
                <View style={{ height: 16 }} />
                <TouchableOpacity
                  style={[styles.barcodeScanButton, isDark && styles.barcodeScanButtonDark]}
                  onPress={handleOpenScan}
                >
                  <Ionicons name="barcode-outline" size={20} color="#007AFF" />
                  <Text style={styles.barcodeScanButtonText}>Barcode scannen</Text>
                </TouchableOpacity>
              </>
            )}
            
            {/* FEATURE 2: Auto-Gewichtung Toggle */}
            <View style={[styles.labelWithHelp, { marginTop: categoryInfo.id === 'lebensmittel' ? 20 : 0 }]}>
              <Text style={[styles.label, isDark && styles.textDark]}>Auto-Gewichtung</Text>
              <Switch
                value={autoWeight}
                onValueChange={setAutoWeight}
                trackColor={{ false: '#ccc', true: '#ccc' }}
                thumbColor={autoWeight ? '#FF6B6B' : '#f4f3f4'}
              />
            </View>
            {!autoWeight && (
              <>
                <View style={[styles.labelWithHelp, { marginTop: 10 }]}>
                  <Text style={[styles.label, isDark && styles.textDark]}>Gewichtung (%)</Text>
                  <TouchableOpacity 
                    onPress={() => Alert.alert(
                      'Gewichtung',
                      'Gewichtung = Dein Budget-Anteil! Z. B. Miete 30% (600€ von 2.000€ Ausgaben).\n\nNach 10 Preisaktualisierungen wird die Gewichtung automatisch angepasst.',
                      [{ text: 'OK' }]
                    )}
                    style={styles.helpIcon}
                  >
                    <Ionicons name="help-circle-outline" size={20} color={isDark ? '#999' : '#666'} />
                  </TouchableOpacity>
                </View>
                <TextInput
                  style={[styles.input, isDark && styles.inputDark]}
                  placeholder="z.B. 10"
                  placeholderTextColor={isDark ? '#666' : '#999'}
                  keyboardType="decimal-pad"
                  value={newProduct.weight}
                  onChangeText={(text) => setNewProduct({ ...newProduct, weight: text })}
                  returnKeyType="done"
                  onSubmitEditing={() => Keyboard.dismiss()}
                />
              </>
            )}
            
            {/* FEATURE: Rechnungsdatum */}
            <Text style={[styles.label, isDark && styles.textDark, { marginTop: 15 }]}>
              📅 Rechnungsdatum
            </Text>
            
            <TextInput
              style={[styles.input, isDark && styles.inputDark, { marginTop: 8, padding: 10, fontSize: 14 }]}
              placeholder="DD.MM.YYYY"
              placeholderTextColor={isDark ? '#666' : '#999'}
              value={addDateFormatted}
              onChangeText={(text) => handleDateInput(text, setAddDateFormatted)}
              onFocus={() => setAddDateFormatted('')}
              maxLength={10}
              keyboardType="number-pad"
              returnKeyType="done"
              onSubmitEditing={() => Keyboard.dismiss()}
            />
            
            <Text style={[styles.conversionHint, { marginTop: 4 }]}>
              Tippe ins Feld um ein neues Datum einzugeben (DD.MM.YYYY).
            </Text>
            
            {/* PREISHISTORIE BEARBEITEN - Wenn editingProduct */}
            {editingProduct && editingProduct.history && editingProduct.history.length > 0 && (
              <>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 20, marginBottom: 10 }}>
                  <Text style={[styles.label, isDark && styles.textDark, { marginTop: 0, marginBottom: 0 }]}>
                    📊 Preishistorie ({editingProduct.history.length})
                  </Text>
                  <TouchableOpacity
                    style={{ 
                      flexDirection: 'row', 
                      alignItems: 'center', 
                      paddingHorizontal: 10,
                      paddingVertical: 5,
                      backgroundColor: isDark ? '#333' : '#f0f0f0',
                      borderRadius: 6
                    }}
                    onPress={() => setHistorySortNewestFirst(!historySortNewestFirst)}
                  >
                    <Ionicons 
                      name={historySortNewestFirst ? "arrow-down" : "arrow-up"} 
                      size={16} 
                      color={isDark ? '#fff' : '#333'} 
                    />
                    <Text style={{ 
                      marginLeft: 4, 
                      fontSize: 12, 
                      color: isDark ? '#fff' : '#333' 
                    }}>
                      {historySortNewestFirst ? 'Neueste' : 'Älteste'}
                    </Text>
                  </TouchableOpacity>
                </View>
                <View style={[styles.historyContainer, isDark && styles.historyContainerDark]}>
                  {(() => {
                    const sortedHistory = [...editingProduct.history].sort((a, b) => {
                      const dateA = new Date(a.date).getTime();
                      const dateB = new Date(b.date).getTime();
                      return historySortNewestFirst ? dateB - dateA : dateA - dateB;
                    });
                    return sortedHistory.map((entry, idx) => {
                      const originalIdx = editingProduct.history.findIndex(h => h.date === entry.date && h.price === entry.price);
                      const hasQuantity = entry.quantityValue && entry.quantityUnit;
                      const displayPricePerUnit = entry.pricePerUnit || 
                        (hasQuantity ? calculatePricePerUnit(entry.price, entry.quantityValue, entry.quantityUnit) : null);
                      const baseUnit = hasQuantity ? 
                        (entry.quantityUnit === 'g' || entry.quantityUnit === 'kg' ? 'kg' : 
                         entry.quantityUnit === 'ml' || entry.quantityUnit === 'L' ? 'L' : 'Stk') : null;
                      
                      return (
                        <View key={originalIdx} style={[styles.historyEntry, isDark && styles.historyEntryDark]}>
                          <View style={styles.historyEntryContent}>
                            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                              <Text style={[styles.historyPrice, isDark && styles.textDark]}>
                                €{parseFloat(entry.price).toFixed(2)}
                              </Text>
                              {hasQuantity && (
                                <Text style={{ fontSize: 11, color: isDark ? '#888' : '#999', marginLeft: 6 }}>
                                  ({entry.quantityValue}{entry.quantityUnit})
                                </Text>
                              )}
                            </View>
                            <Text style={[styles.historyDate, isDark && styles.textDark]}>
                              {new Date(entry.date).toLocaleDateString('de-DE')}
                            </Text>
                          </View>
                          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                            <TouchableOpacity
                              style={[styles.historyDeleteButton, { marginRight: 8 }]}
                              onPress={() => {
                                setHistoryEditProduct(editingProduct);
                                setEditingHistoryIndex(originalIdx);
                                setEditHistoryQuantityValue(entry.quantityValue?.toString() || '');
                                setEditHistoryQuantityUnit(entry.quantityUnit || 'g');
                                setShowEditHistoryModal(true);
                              }}
                            >
                              <Ionicons name="pencil-outline" size={18} color={categoryInfo.color} />
                            </TouchableOpacity>
                            <TouchableOpacity
                              style={styles.historyDeleteButton}
                              onPress={() => {
                                Alert.alert(
                                  'Löschen?',
                                  `Preis €${parseFloat(entry.price).toFixed(2)} vom ${new Date(entry.date).toLocaleDateString('de-DE')} löschen?`,
                                  [
                                    { text: 'Abbrechen', style: 'cancel' },
                                    {
                                      text: 'Löschen',
                                      style: 'destructive',
                                      onPress: () => {
                                        const newHistory = editingProduct.history.filter((_, i) => i !== originalIdx);
                                        setEditingProduct({ ...editingProduct, history: newHistory });
                                      }
                                    }
                                  ]
                                );
                              }}
                            >
                              <Ionicons name="trash-outline" size={18} color="#ff4444" />
                            </TouchableOpacity>
                          </View>
                        </View>
                      );
                    });
                  })()}
                </View>
              </>
            )}
            </ScrollView>
            
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => {
                  setShowAddForm(false);
                  setEditingProduct(null);
                  setAutoWeight(true);
                  setAddDateFormatted(getTodayFormatted());
                }}
              >
                <Text style={styles.cancelButtonText}>Abbrechen</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[
                  styles.modalButton, 
                  styles.saveButton, 
                  { backgroundColor: categoryInfo.color },
                  isSubmitting && styles.disabledButton
                ]}
                onPress={editingProduct ? handleSaveEditProduct : handleAddProduct}
                disabled={isSubmitting}
              >
                <Text style={styles.saveButtonText}>
                  {editingProduct ? 'Speichern' : (isSubmitting ? 'Wird hinzugefügt...' : 'Hinzufügen')}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
        </KeyboardAvoidingView>
      </Modal>

      <Modal visible={showAssignModal} animationType="slide" transparent={true}>
        <View style={styles.modalContainer}>
          <View style={[styles.modalContent, isDark && styles.modalContentDark, { maxHeight: '80%' }]}>
            <Text style={[styles.modalTitle, isDark && styles.textDark]}>
              {scannedData?.name || 'Produkt'} gescannt
            </Text>
            
            {scannedData?.price ? (
              <Text style={[styles.scannedPrice, isDark && styles.textDark]}>
                Preis: {scannedData.price}€
              </Text>
            ) : (
              <>
                <Text style={[styles.noPriceWarning, isDark && styles.textDark]}>
                  ⚠️ Kein Preis in Datenbank gefunden
                </Text>
                <Text style={[styles.label, isDark && styles.textDark, { marginTop: 12 }]}>
                  Preis manuell eingeben
                </Text>
                <TextInput
                  style={[styles.input, isDark && styles.inputDark, { marginTop: 8, marginBottom: 15 }]}
                  placeholder="z.B. 3,99"
                  placeholderTextColor={isDark ? '#666' : '#999'}
                  keyboardType="decimal-pad"
                  value={manualScannedPrice}
                  onChangeText={setManualScannedPrice}
                  returnKeyType="done"
                  onSubmitEditing={() => Keyboard.dismiss()}
                />
              </>
            )}
            
            {products.length > 0 ? (
              <>
                <Text style={[styles.assignLabel, isDark && styles.textDark]}>
                  Wähle ein Produkt zum Aktualisieren:
                </Text>
                
                <ScrollView style={[styles.productSelectionList, { flexGrow: 0 }]}>
                  {products.map(product => (
                    <TouchableOpacity
                      key={product.id}
                      style={[
                        styles.productSelectionItem,
                        isDark && styles.productSelectionItemDark,
                        selectedProductId === product.id && styles.productSelectionItemSelected
                      ]}
                      onPress={() => setSelectedProductId(product.id)}
                    >
                      <View style={styles.radioButton}>
                        {selectedProductId === product.id && (
                          <View style={styles.radioButtonInner} />
                        )}
                      </View>
                      <Text style={[styles.productSelectionText, isDark && styles.textDark]}>
                        {product.name}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
                
                <View style={styles.modalButtonContainer}>
                  <TouchableOpacity
                    style={[styles.modalButton, styles.cancelButton]}
                    onPress={() => {
                      setShowAssignModal(false);
                      setScannedData(null);
                      setSelectedProductId(null);
                      setManualScannedPrice('');
                    }}
                  >
                    <Text style={styles.cancelButtonText}>Abbrechen</Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity
                    style={[styles.modalButton, styles.saveButton, { backgroundColor: categoryInfo.color }]}
                    onPress={handleAssignToExisting}
                  >
                    <Text style={styles.saveButtonText}>Aktualisieren</Text>
                  </TouchableOpacity>
                </View>
                
                <TouchableOpacity
                  style={[styles.createNewButton]}
                  onPress={handleCreateNew}
                >
                  <Text style={styles.createNewButtonText}>Als neue Ausgabe anlegen</Text>
                </TouchableOpacity>
              </>
            ) : (
              <>
                <Text style={[styles.noProductsText, isDark && styles.textDark]}>
                  Du hast noch keine Ausgaben in dieser Kategorie. Lege das gescannte Produkt als neue Ausgabe an.
                </Text>
                
                <View style={styles.modalButtonContainer}>
                  <TouchableOpacity
                    style={[styles.modalButton, styles.cancelButton]}
                    onPress={() => {
                      setShowAssignModal(false);
                      setScannedData(null);
                      setManualScannedPrice('');
                    }}
                  >
                    <Text style={styles.cancelButtonText}>Abbrechen</Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity
                    style={[styles.modalButton, styles.saveButton, { backgroundColor: categoryInfo.color }]}
                    onPress={handleCreateNew}
                  >
                    <Text style={styles.saveButtonText}>Anlegen</Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>

      <Modal visible={showUpdateModal} animationType="slide" transparent={true}>
        <View style={styles.modalContainer}>
          <View style={[styles.modalContent, isDark && styles.modalContentDark]}>
            <Text style={[styles.modalTitle, isDark && styles.textDark]}>
              Preis aktualisieren
            </Text>
            
            <ScrollView style={styles.modalScrollView} showsVerticalScrollIndicator={false}>
              <Text style={[styles.label, isDark && styles.textDark, { marginBottom: 4 }]}>
                {currentUpdateProduct?.name}
              </Text>
              <Text style={[styles.conversionHint, { marginBottom: 12 }]}>
                Neuer Preis: {currentUpdateProduct && formatPrice(currentUpdateProduct.newPrice, currentUpdateProduct)}
              </Text>
              
              {categoryInfo.id === 'lebensmittel' && (
                <>
                  <Text style={[styles.label, isDark && styles.textDark]}>
                    Aktuelle Menge & Einheit
                    <Text style={styles.conversionHint}> • Für Shrinkflation-Tracking</Text>
                  </Text>
                  
                  <TextInput
                    style={[styles.input, isDark && styles.inputDark, { marginTop: 8 }]}
                    placeholder="z.B. 500"
                    placeholderTextColor={isDark ? '#666' : '#999'}
                    keyboardType="decimal-pad"
                    value={updateQuantityValue}
                    onChangeText={setUpdateQuantityValue}
                    returnKeyType="done"
                    onSubmitEditing={() => Keyboard.dismiss()}
                  />
                  
                  <View style={styles.unitChipContainer}>
                    {QUANTITY_UNITS.map(unit => (
                      <TouchableOpacity
                        key={unit.value}
                        style={[
                          styles.unitChip,
                          isDark && styles.unitChipDark,
                          updateQuantityUnit === unit.value && styles.unitChipActive,
                          updateQuantityUnit === unit.value && { backgroundColor: categoryInfo.color }
                        ]}
                        onPress={() => setUpdateQuantityUnit(unit.value)}
                      >
                        <Text style={[
                          styles.unitChipText,
                          isDark && updateQuantityUnit !== unit.value && { color: '#999' },
                          updateQuantityUnit === unit.value && styles.unitChipTextActive
                        ]}>
                          {unit.value}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                  
                  {currentUpdateProduct && updateQuantityValue && (
                    <Text style={[styles.pricePerUnitHint, isDark && styles.textDark]}>
                      ≈ {(() => {
                        try {
                          const qty = parseFloat(updateQuantityValue.replace(',', '.'));
                          if (!isNaN(qty) && qty > 0) {
                            const ppu = calculatePricePerUnit(currentUpdateProduct.newPrice, qty, updateQuantityUnit);
                            const { baseUnit } = normalizeQuantity(qty, updateQuantityUnit);
                            return formatPricePerUnit(ppu, baseUnit);
                          }
                          return '--';
                        } catch {
                          return '--';
                        }
                      })()}
                    </Text>
                  )}
                </>
              )}

              {/* FEATURE 4: Manuelles Datum */}
              <Text style={[styles.label, isDark && styles.textDark, { marginTop: 15 }]}>
                📅 Rechnungsdatum
              </Text>
              
              <TextInput
                style={[styles.input, isDark && styles.inputDark, { marginTop: 8, padding: 10, fontSize: 14 }]}
                placeholder="DD.MM.YYYY"
                placeholderTextColor={isDark ? '#666' : '#999'}
                value={updateDateFormatted}
                onChangeText={(text) => handleDateInput(text, setUpdateDateFormatted)}
                onFocus={() => setUpdateDateFormatted('')}
                maxLength={10}
                keyboardType="number-pad"
                returnKeyType="done"
                onSubmitEditing={() => Keyboard.dismiss()}
              />
              
              <Text style={[styles.conversionHint, { marginTop: 4 }]}>
                Tippe ins Feld um ein neues Datum einzugeben (DD.MM.YYYY).
              </Text>
            </ScrollView>
            
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => {
                  setShowUpdateModal(false);
                  setCurrentUpdateProduct(null);
                  setUpdateDateFormatted(getTodayFormatted());
                  setUpdateQuantityValue('');
                  setUpdateQuantityUnit('g');
                }}
              >
                <Text style={styles.cancelButtonText}>Abbrechen</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[styles.modalButton, styles.saveButton, { backgroundColor: categoryInfo.color }]}
                onPress={() => {
                  // Only validate quantity for Lebensmittel category
                  let qty = null;
                  let unit = null;
                  
                  if (categoryInfo.id === 'lebensmittel') {
                    if (!updateQuantityValue) {
                      Alert.alert('Fehler', 'Bitte gib eine Menge ein');
                      return;
                    }
                    qty = parseFloat(updateQuantityValue.replace(',', '.'));
                    if (isNaN(qty) || qty <= 0) {
                      Alert.alert('Fehler', 'Bitte gib eine gültige Menge ein');
                      return;
                    }
                    unit = updateQuantityUnit;
                  }
                  
                  confirmPriceUpdate(
                    currentUpdateProduct,
                    currentUpdateProduct.newPrice,
                    currentUpdateProduct.isDifferential,
                    currentUpdateProduct.delta,
                    qty,
                    unit
                  );
                }}
              >
                <Text style={styles.saveButtonText}>Aktualisieren</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <Modal visible={showDetailModal} animationType="slide" transparent={true}>
        <View style={styles.modalContainer}>
          <View style={[styles.modalContent, isDark && styles.modalContentDark, { maxHeight: '85%' }]}>
            {detailProduct && (
              <>
                <View style={styles.detailHeader}>
                  <Text style={[styles.detailProductName, isDark && styles.textDark]} numberOfLines={2}>
                    {detailProduct.name}
                  </Text>
                  <TouchableOpacity 
                    style={styles.detailEditButton}
                    onPress={() => {
                      setShowDetailModal(false);
                      handleEditProduct(detailProduct);
                    }}
                  >
                    <Ionicons name="pencil" size={22} color={categoryInfo.color} />
                  </TouchableOpacity>
                </View>

                <ScrollView style={styles.detailScrollView} showsVerticalScrollIndicator={false}>
                  <View style={[styles.detailSection, isDark && styles.detailSectionDark]}>
                    <Text style={[styles.detailLabel, isDark && styles.textDark]}>Aktueller Preis</Text>
                    <Text style={[styles.detailValue, { color: categoryInfo.color }]}>
                      {formatPrice(detailProduct.currentPrice, detailProduct)}
                    </Text>
                    {detailProduct.frequency && detailProduct.frequency !== 'monthly' && (
                      <Text style={[styles.detailSubtext, isDark && styles.textDark]}>
                        ({detailProduct.frequency === 'quarterly' ? 'Quartalsweise' : 'Jährlich'} abgerechnet)
                      </Text>
                    )}
                  </View>

                  <View style={[styles.detailSection, isDark && styles.detailSectionDark]}>
                    <Text style={[styles.detailLabel, isDark && styles.textDark]}>Preissteigerung</Text>
                    {(() => {
                      const inflation = calculateInflation(detailProduct);
                      if (inflation === null) {
                        return <Text style={[styles.detailValue, isDark && styles.textDark]}>--</Text>;
                      }
                      const isPositive = inflation > 0;
                      const isNegative = inflation < 0;
                      
                      // Calculate annual rate (CAGR) - uses unit pricing for Lebensmittel
                      let annualRate = null;
                      if (detailProduct.history && detailProduct.history.length >= 1) {
                        const sortedHistory = [...detailProduct.history].sort((a, b) => 
                          new Date(a.date).getTime() - new Date(b.date).getTime()
                        );
                        const oldestDate = new Date(sortedHistory[0].date);
                        const newestDate = new Date(sortedHistory[sortedHistory.length - 1].date);
                        const years = (newestDate.getTime() - oldestDate.getTime()) / (365.25 * 24 * 60 * 60 * 1000);
                        
                        if (years >= 0.5) { // Only show if at least 6 months of data
                          const oldest = sortedHistory[0];
                          const newest = sortedHistory[sortedHistory.length - 1];
                          
                          // For Lebensmittel with unit pricing, use pricePerUnit for accurate CAGR
                          const hasUnitPricing = detailProduct.category === 'lebensmittel' &&
                            oldest.quantityValue && oldest.quantityUnit &&
                            newest.quantityValue && newest.quantityUnit;
                          
                          let startValue, endValue;
                          if (hasUnitPricing) {
                            startValue = oldest.pricePerUnit || calculatePricePerUnit(oldest.price, oldest.quantityValue, oldest.quantityUnit);
                            endValue = newest.pricePerUnit || calculatePricePerUnit(newest.price, newest.quantityValue, newest.quantityUnit);
                          } else {
                            startValue = oldest.price;
                            endValue = newest.price;
                          }
                          
                          if (startValue > 0) {
                            annualRate = (Math.pow(endValue / startValue, 1 / years) - 1) * 100;
                          }
                        }
                      }
                      
                      return (
                        <View>
                          <View style={styles.inflationRow}>
                            <Ionicons 
                              name={isPositive ? "trending-up" : isNegative ? "trending-down" : "remove"} 
                              size={24} 
                              color={isPositive ? '#FF6B6B' : isNegative ? '#4CAF50' : '#666'} 
                            />
                            <Text style={[
                              styles.detailValue, 
                              { color: isPositive ? '#FF6B6B' : isNegative ? '#4CAF50' : (isDark ? '#e0e0e0' : '#333') }
                            ]}>
                              {isPositive ? '+' : ''}{inflation.toFixed(1)}%
                            </Text>
                          </View>
                          {annualRate !== null && (
                            <Text style={[styles.detailSubtext, { marginTop: 4, color: annualRate > 0 ? '#FF6B6B' : annualRate < 0 ? '#4CAF50' : (isDark ? '#888' : '#666') }]}>
                              {annualRate > 0 ? '+' : ''}{annualRate.toFixed(1)}% pro Jahr
                            </Text>
                          )}
                        </View>
                      );
                    })()}
                    <Text style={[styles.detailSubtext, isDark && styles.textDark]}>
                      seit {detailProduct.history && detailProduct.history.length > 0 
                        ? new Date([...detailProduct.history].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())[0].date).toLocaleDateString('de-DE')
                        : new Date(detailProduct.createdAt).toLocaleDateString('de-DE')}
                    </Text>
                  </View>

                  {detailProduct.quantityValue && (
                    <View style={[styles.detailSection, isDark && styles.detailSectionDark]}>
                      <Text style={[styles.detailLabel, isDark && styles.textDark]}>Menge</Text>
                      <Text style={[styles.detailValue, isDark && styles.textDark]}>
                        {detailProduct.quantityValue} {detailProduct.quantityUnit}
                      </Text>
                      {detailProduct.pricePerUnit && (
                        <Text style={[styles.detailSubtext, { color: '#4CAF50' }]}>
                          {(() => {
                            const { baseUnit } = normalizeQuantity(detailProduct.quantityValue, detailProduct.quantityUnit);
                            return formatPricePerUnit(detailProduct.pricePerUnit, baseUnit);
                          })()}
                        </Text>
                      )}
                    </View>
                  )}

                  {detailProduct.history && detailProduct.history.length > 0 && (
                    <View style={[styles.detailSection, isDark && styles.detailSectionDark, { marginBottom: 0 }]}>
                      <View style={styles.detailHistoryHeader}>
                        <Text style={[styles.detailLabel, isDark && styles.textDark]}>
                          Preishistorie ({detailProduct.history.length})
                        </Text>
                      </View>
                      <View style={styles.detailHistoryList}>
                        {(() => {
                          const sortedHistory = [...detailProduct.history]
                            .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
                          return sortedHistory.slice(0, 10).map((entry, sortedIdx) => {
                            const originalIdx = detailProduct.history.findIndex(h => h.date === entry.date && h.price === entry.price);
                            const hasQuantity = entry.quantityValue && entry.quantityUnit;
                            return (
                              <View key={sortedIdx} style={[styles.detailHistoryEntry, isDark && styles.detailHistoryEntryDark, { justifyContent: 'space-between' }]}>
                                <View style={{ flex: 1 }}>
                                  <Text style={[styles.detailHistoryPrice, isDark && styles.textDark]}>
                                    {hasQuantity ? (
                                      `${entry.quantityValue} ${entry.quantityUnit} - €${parseFloat(entry.price).toFixed(2)}`
                                    ) : (
                                      formatPrice(entry.price, detailProduct)
                                    )}
                                  </Text>
                                  <Text style={[styles.detailHistoryDate, isDark && styles.textDark]}>
                                    {new Date(entry.date).toLocaleDateString('de-DE')}
                                  </Text>
                                </View>
                                <TouchableOpacity
                                  style={{ padding: 8, marginLeft: 8 }}
                                  onPress={() => {
                                    console.log('History edit button pressed', { originalIdx, entry, detailProduct: detailProduct?.name });
                                    setHistoryEditProduct(detailProduct);
                                    setEditingHistoryIndex(originalIdx);
                                    setEditHistoryQuantityValue(entry.quantityValue?.toString() || '');
                                    setEditHistoryQuantityUnit(entry.quantityUnit || 'g');
                                    // Close detail modal first, then open history edit modal
                                    setShowDetailModal(false);
                                    setTimeout(() => setShowEditHistoryModal(true), 100);
                                  }}
                                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                                >
                                  <Ionicons name="pencil-outline" size={18} color={categoryInfo.color} />
                                </TouchableOpacity>
                              </View>
                            );
                          });
                        })()}
                        {detailProduct.history.length > 10 && (
                          <Text style={[styles.detailSubtext, { textAlign: 'center', marginTop: 8 }]}>
                            +{detailProduct.history.length - 10} weitere Einträge
                          </Text>
                        )}
                      </View>
                    </View>
                  )}
                </ScrollView>

                <View style={styles.detailButtonRow}>
                  <TouchableOpacity
                    style={[styles.detailCloseButton, { backgroundColor: categoryInfo.color, flex: 1 }]}
                    onPress={() => {
                      setShowDetailModal(false);
                      setDetailProduct(null);
                      // If we came here just for viewing, go back to previous screen
                      if (viewOnlyMode) {
                        setViewOnlyMode(false);
                        navigation.goBack();
                      }
                    }}
                  >
                    <Text style={styles.detailCloseButtonText}>Schließen</Text>
                  </TouchableOpacity>
                </View>
                
                <TouchableOpacity
                  style={styles.detailDeleteButton}
                  onPress={() => {
                    setShowDetailModal(false);
                    handleDeleteProduct(detailProduct);
                    setDetailProduct(null);
                    // If we came here just for viewing, go back after delete
                    if (viewOnlyMode) {
                      setViewOnlyMode(false);
                      navigation.goBack();
                    }
                  }}
                >
                  <Ionicons name="trash-outline" size={18} color="#ff4444" />
                  <Text style={styles.detailDeleteButtonText}>Artikel löschen</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </Modal>

      <Modal visible={showEditHistoryModal} animationType="slide" transparent={true}>
        <View style={styles.modalContainer}>
          <View style={[styles.modalContent, isDark && styles.modalContentDark, { maxHeight: '60%' }]}>
            <Text style={[styles.modalTitle, isDark && styles.textDark]}>
              Mengenangabe bearbeiten
            </Text>
            
            {historyEditProduct && editingHistoryIndex !== null && historyEditProduct.history && historyEditProduct.history[editingHistoryIndex] && (
              <>
                <Text style={[styles.label, isDark && styles.textDark, { marginBottom: 8 }]}>
                  Preis: €{parseFloat(historyEditProduct.history[editingHistoryIndex].price).toFixed(2)} 
                  {' '}({new Date(historyEditProduct.history[editingHistoryIndex].date).toLocaleDateString('de-DE')})
                </Text>
                
                <Text style={[styles.label, isDark && styles.textDark]}>
                  Menge eingeben
                </Text>
                <View style={{ flexDirection: 'row', gap: 10 }}>
                  <TextInput
                    style={[styles.input, isDark && styles.inputDark, { flex: 2 }]}
                    placeholder="z.B. 500"
                    placeholderTextColor={isDark ? '#666' : '#999'}
                    keyboardType="decimal-pad"
                    value={editHistoryQuantityValue}
                    onChangeText={(text) => setEditHistoryQuantityValue(text.replace(',', '.'))}
                    returnKeyType="done"
                    onSubmitEditing={() => Keyboard.dismiss()}
                  />
                  <View style={[styles.input, isDark && styles.inputDark, { flex: 1, padding: 0 }]}>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, padding: 10 }}>
                        {QUANTITY_UNITS.map((unitObj) => (
                          <TouchableOpacity
                            key={unitObj.value}
                            style={{
                              paddingHorizontal: 12,
                              paddingVertical: 6,
                              borderRadius: 6,
                              backgroundColor: editHistoryQuantityUnit === unitObj.value ? categoryInfo.color : (isDark ? '#333' : '#e0e0e0'),
                            }}
                            onPress={() => setEditHistoryQuantityUnit(unitObj.value)}
                          >
                            <Text style={{
                              color: editHistoryQuantityUnit === unitObj.value ? '#fff' : (isDark ? '#e0e0e0' : '#333'),
                              fontWeight: editHistoryQuantityUnit === unitObj.value ? 'bold' : 'normal',
                            }}>
                              {unitObj.value}
                            </Text>
                          </TouchableOpacity>
                        ))}
                      </View>
                    </ScrollView>
                  </View>
                </View>
                
                {editHistoryQuantityValue && !isNaN(parseFloat(editHistoryQuantityValue)) && parseFloat(editHistoryQuantityValue) > 0 && (
                  <Text style={[styles.hintText, isDark && styles.textDark, { marginTop: 12 }]}>
                    Einheitspreis: {(() => {
                      const qty = parseFloat(editHistoryQuantityValue);
                      const price = historyEditProduct.history[editingHistoryIndex].price;
                      const ppu = calculatePricePerUnit(price, qty, editHistoryQuantityUnit);
                      const { baseUnit } = normalizeQuantity(qty, editHistoryQuantityUnit);
                      return formatPricePerUnit(ppu, baseUnit);
                    })()}
                  </Text>
                )}
              </>
            )}
            
            <View style={[styles.modalButtons, { marginTop: 20 }]}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => {
                  setShowEditHistoryModal(false);
                  setEditingHistoryIndex(null);
                  setEditHistoryQuantityValue('');
                  setEditHistoryQuantityUnit('g');
                  // Reopen detail modal if we came from there
                  if (historyEditProduct) {
                    setDetailProduct(historyEditProduct);
                    setTimeout(() => setShowDetailModal(true), 100);
                  }
                  setHistoryEditProduct(null);
                }}
              >
                <Text style={styles.cancelButtonText}>Abbrechen</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[styles.modalButton, styles.saveButton, { backgroundColor: categoryInfo.color }]}
                onPress={async () => {
                  if (historyEditProduct && editingHistoryIndex !== null) {
                    const qty = parseFloat(editHistoryQuantityValue);
                    if (!isNaN(qty) && qty > 0) {
                      const newHistory = [...historyEditProduct.history];
                      const entry = newHistory[editingHistoryIndex];
                      const pricePerUnit = calculatePricePerUnit(entry.price, qty, editHistoryQuantityUnit);
                      
                      newHistory[editingHistoryIndex] = {
                        ...entry,
                        quantityValue: qty,
                        quantityUnit: editHistoryQuantityUnit,
                        pricePerUnit: pricePerUnit,
                      };
                      
                      // If we're in edit mode (editingProduct exists), update editingProduct state
                      if (editingProduct && editingProduct.id === historyEditProduct.id) {
                        setEditingProduct({ ...editingProduct, history: newHistory });
                      } else {
                        // If we're in detail mode, save directly to database
                        try {
                          const updatedProduct = { ...historyEditProduct, history: newHistory };
                          await updateProduct(updatedProduct);
                          // Reopen detail modal with updated product
                          setDetailProduct(updatedProduct);
                          setTimeout(() => setShowDetailModal(true), 100);
                          // Reload products list
                          loadData();
                        } catch (error) {
                          console.error('Error saving history edit:', error);
                          Alert.alert('Fehler', 'Änderung konnte nicht gespeichert werden.');
                        }
                      }
                    }
                    setShowEditHistoryModal(false);
                    setEditingHistoryIndex(null);
                    setEditHistoryQuantityValue('');
                    setEditHistoryQuantityUnit('g');
                    setHistoryEditProduct(null);
                  }
                }}
              >
                <Text style={styles.saveButtonText}>Speichern</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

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
  header: {
    alignItems: 'center',
    padding: 20,
    paddingBottom: 10,
  },
  categoryIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 15,
  },
  categoryTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  buttonContainer: {
    padding: 20,
    paddingTop: 10,
    alignItems: 'center',
    gap: 12,
  },
  addButton: {
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    width: '100%',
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    gap: 8,
  },
  scanButtonLocked: {
    backgroundColor: '#e0e0e0',
  },
  scanButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  scanButtonTextLocked: {
    color: '#999',
  },
  hintText: {
    fontSize: 14,
    color: '#666',
    marginTop: 8,
    textAlign: 'center',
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
  actionButtonsRow: {
    flexDirection: 'row',
    gap: 20,
    alignItems: 'center',
  },
  editButton: {
    padding: 8,
  },
  deleteButtonContainer: {
    padding: 8,
  },
  deleteButton: {
    fontSize: 30,
    color: '#ff4444',
    fontWeight: 'bold',
  },
  productDetails: {
    fontSize: 14,
    color: '#555',
    marginBottom: 10,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  priceColumn: {
    flexDirection: 'column',
    gap: 6,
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
    color: '#000',
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  inputDark: {
    backgroundColor: '#2a2a2a',
    color: '#e0e0e0',
    borderColor: '#444',
  },
  frequencyContainer: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 5,
    marginBottom: 5,
  },
  frequencyButton: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    backgroundColor: '#fff',
    alignItems: 'center',
  },
  frequencyButtonActive: {
    borderColor: 'transparent',
  },
  frequencyButtonText: {
    fontSize: 13,
    color: '#666',
    fontWeight: '500',
  },
  frequencyButtonTextActive: {
    color: '#fff',
    fontWeight: '600',
  },
  unitChipContainer: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 10,
    marginBottom: 5,
    flexWrap: 'wrap',
  },
  unitChip: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#ddd',
    backgroundColor: '#fff',
    minWidth: 48,
    alignItems: 'center',
  },
  unitChipDark: {
    backgroundColor: '#2a2a2a',
    borderColor: '#444',
  },
  unitChipActive: {
    borderColor: 'transparent',
  },
  unitChipText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  unitChipTextActive: {
    color: '#fff',
    fontWeight: '600',
  },
  energyTypeContainer: {
    gap: 8,
    marginTop: 5,
    marginBottom: 5,
  },
  energyTypeButton: {
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    backgroundColor: '#fff',
    marginBottom: 8,
  },
  energyTypeButtonDark: {
    backgroundColor: '#2a2a2a',
    borderColor: '#444',
  },
  energyTypeButtonActive: {
    borderColor: 'transparent',
  },
  energyTypeButtonText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  energyTypeButtonTextDark: {
    color: '#999',
  },
  energyTypeButtonTextActive: {
    color: '#fff',
    fontWeight: '600',
  },
  energyInfoBox: {
    backgroundColor: '#f0f8ff',
    borderRadius: 8,
    padding: 12,
    marginTop: 8,
    marginBottom: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#FFC107',
  },
  energyInfoBoxDark: {
    backgroundColor: '#1a2a3a',
    borderLeftColor: '#FFC107',
  },
  energyInfoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  energyInfoTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  energyInfoText: {
    fontSize: 13,
    color: '#555',
    lineHeight: 18,
    marginBottom: 6,
  },
  energyInfoExample: {
    fontSize: 12,
    color: '#777',
    fontStyle: 'italic',
    lineHeight: 16,
  },
  priceUpdateContainer: {
    marginTop: 8,
  },
  priceUpdateHint: {
    fontSize: 11,
    color: '#888',
    marginBottom: 4,
    fontStyle: 'italic',
  },
  priceInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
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
    maxHeight: '85%',
  },
  modalContentDark: {
    backgroundColor: '#1e1e1e',
  },
  modalScrollView: {
    maxHeight: '100%',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#333',
  },
  labelWithHelp: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
    gap: 6,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  helpIcon: {
    padding: 2,
  },
  conversionHint: {
    fontSize: 12,
    color: '#666',
    fontWeight: '400',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  modalButton: {
    flex: 1,
    padding: 12,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 5,
    minHeight: 44,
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
  disabledButton: {
    opacity: 0.5,
  },
  saveButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 13,
    numberOfLines: 1,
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
  scannedPrice: {
    fontSize: 16,
    color: '#4CAF50',
    fontWeight: '600',
    marginBottom: 15,
    textAlign: 'center',
  },
  noPriceWarning: {
    fontSize: 15,
    color: '#FF9800',
    fontWeight: '600',
    marginTop: 12,
    marginBottom: 8,
    textAlign: 'center',
  },
  assignLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 10,
  },
  productSelectionList: {
    maxHeight: 200,
    marginBottom: 15,
  },
  productSelectionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    marginBottom: 8,
  },
  productSelectionItemDark: {
    backgroundColor: '#2a2a2a',
  },
  productSelectionItemSelected: {
    backgroundColor: '#e3f2fd',
  },
  radioButton: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#666',
    marginRight: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioButtonInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#4CAF50',
  },
  productSelectionText: {
    fontSize: 16,
    color: '#333',
  },
  modalButtonContainer: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 10,
  },
  createNewButton: {
    marginTop: 15,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ccc',
    alignItems: 'center',
  },
  createNewButtonText: {
    color: '#666',
    fontSize: 14,
    fontWeight: '500',
  },
  noProductsText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 15,
    textAlign: 'center',
    lineHeight: 20,
  },
  quantityRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: 8,
    marginBottom: 12,
  },
  unitPicker: {
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    height: 50,
    width: '100%',
  },
  unitPickerDark: {
    backgroundColor: '#2a2a2a',
    color: '#fff',
  },
  pricePerUnitHint: {
    fontSize: 13,
    color: '#4CAF50',
    fontWeight: '600',
    marginTop: 6,
    textAlign: 'right',
  },
  fieldHint: {
    fontSize: 11,
    color: '#666',
    marginTop: 4,
    textAlign: 'center',
  },
  historyContainer: {
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
    padding: 10,
    marginBottom: 15,
    borderLeftWidth: 4,
    borderLeftColor: '#FF6B6B',
  },
  historyContainerDark: {
    backgroundColor: '#1e1e1e',
  },
  historyEntry: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 10,
    marginBottom: 6,
    backgroundColor: '#fff',
    borderRadius: 6,
  },
  historyEntryDark: {
    backgroundColor: '#2a2a2a',
  },
  historyEntryContent: {
    flex: 1,
  },
  historyPrice: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  historyDate: {
    fontSize: 12,
    color: '#999',
    marginTop: 2,
  },
  historyDeleteButton: {
    padding: 8,
  },
  datePickerButton: {
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
    padding: 12,
    paddingHorizontal: 15,
    borderWidth: 1,
    borderColor: '#ddd',
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
    marginBottom: 10,
  },
  datePickerButtonDark: {
    backgroundColor: '#2a2a2a',
    borderColor: '#444',
  },
  datePickerButtonText: {
    fontSize: 16,
    color: '#333',
  },
  datePickerIOSContainer: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    justifyContent: 'flex-end',
  },
  datePickerIOSContainerDark: {
    backgroundColor: '#1a1a1a',
  },
  datePickerIOSHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#ddd',
  },
  datePickerIOSCancel: {
    fontSize: 16,
    color: '#999',
  },
  datePickerIOSDone: {
    fontSize: 16,
    color: '#FF6B6B',
    fontWeight: '600',
  },
  detailHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
    gap: 12,
  },
  detailProductName: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  detailEditButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: 'rgba(0,0,0,0.05)',
  },
  detailScrollView: {
    flexGrow: 0,
  },
  detailSection: {
    backgroundColor: '#f9f9f9',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  detailSectionDark: {
    backgroundColor: '#2a2a2a',
  },
  detailLabel: {
    fontSize: 13,
    color: '#666',
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  detailValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
  },
  detailSubtext: {
    fontSize: 13,
    color: '#888',
    marginTop: 4,
  },
  inflationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  detailHistoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  detailHistoryList: {
    gap: 8,
  },
  detailHistoryEntry: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 8,
  },
  detailHistoryEntryDark: {
    backgroundColor: '#1e1e1e',
  },
  detailHistoryPrice: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  detailHistoryDate: {
    fontSize: 14,
    color: '#888',
  },
  detailButtonRow: {
    flexDirection: 'row',
    marginTop: 16,
    gap: 10,
  },
  detailCloseButton: {
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  detailCloseButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  detailDeleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 12,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ff4444',
    backgroundColor: 'transparent',
  },
  detailDeleteButtonText: {
    color: '#ff4444',
    fontSize: 14,
    fontWeight: '500',
  },
  pricePerUnitPreview: {
    backgroundColor: '#e8f5e9',
    padding: 12,
    borderRadius: 8,
    marginTop: 12,
  },
  pricePerUnitPreviewDark: {
    backgroundColor: '#1a3a1a',
  },
  pricePerUnitText: {
    fontSize: 14,
    color: '#2e7d32',
    fontWeight: '500',
    textAlign: 'center',
  },
  pricePerUnitTextDark: {
    color: '#81c784',
  },
  suggestionsContainer: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    marginTop: 4,
    maxHeight: 200,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  suggestionsContainerDark: {
    backgroundColor: '#2a2a2a',
    borderColor: '#444',
  },
  suggestionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
  },
  suggestionItemDark: {
    backgroundColor: '#2a2a2a',
  },
  suggestionBorder: {
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  suggestionText: {
    fontSize: 14,
    color: '#333',
  },
});
