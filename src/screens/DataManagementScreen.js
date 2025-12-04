import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ScrollView,
  useColorScheme,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as DocumentPicker from 'expo-document-picker';
import { getProducts, addProduct, updateProduct, getSettings } from '../services/database';
import { emitProductsRefresh } from '../services/eventBus';
import { EXPENSE_TYPES } from '../types';
import { isFreePremiumPeriod } from '../services/premiumService';

// Valid expense type IDs for import validation
const VALID_EXPENSE_TYPE_IDS = EXPENSE_TYPES.map(t => t.id);

// Map legacy subcategory names to new expenseType IDs
const LEGACY_SUBCATEGORY_MAP = {
  'strom': 'strom',
  'gas': 'gas', 
  'wasser': 'wasser',
  'heizoel': 'heizoel',
  'heizöl': 'heizoel',
  'pellets': 'pellets',
  'fernwaerme': 'fernwaerme',
  'fernwärme': 'fernwaerme',
  'holz': 'holz',
  'brennholz': 'holz',
  'benzin': 'benzin',
  'diesel': 'diesel',
  // Also accept display names
  'Strom': 'strom',
  'Gas': 'gas',
  'Wasser': 'wasser',
  'Heizöl': 'heizoel',
  'Pellets': 'pellets',
  'Fernwärme': 'fernwaerme',
  'Brennholz': 'holz',
  'Benzin': 'benzin',
  'Diesel': 'diesel',
};

// Map German frequency names to internal values
const FREQUENCY_MAP = {
  'monthly': 'monthly',
  'quarterly': 'quarterly',
  'yearly': 'yearly',
  // German names
  'monatlich': 'monthly',
  'vierteljährlich': 'quarterly',
  'vierteljaehrlich': 'quarterly',
  'quartalsweise': 'quarterly',
  'jährlich': 'yearly',
  'jaehrlich': 'yearly',
};

export default function DataManagementScreen({ navigation }) {
  const colorScheme = useColorScheme();
  const isDarkMode = colorScheme === 'dark';
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const currentSettings = await getSettings();
      setSettings(currentSettings);
    } catch (error) {
      console.error('Error loading settings:', error);
    } finally {
      setLoading(false);
    }
  };

  // Premium check
  const isPremium = settings?.isPremium || false;

  const handleExportCSV = async () => {
    try {
      const products = await getProducts();
      
      if (products.length === 0) {
        Alert.alert('Keine Daten', 'Du hast noch keine Ausgaben zum Exportieren.');
        return;
      }

      // CSV Header (with quantity and frequency fields)
      const header = 'Name,Kategorie,Ausgabentyp,Startpreis (€),Aktueller Preis (€),Gewichtung (%),Frequenz,Menge,Einheit,Preis/Einheit (€),Erstellt am\n';
      
      // CSV Rows
      const rows = products.map(product => {
        const name = `"${product.name.replace(/"/g, '""')}"`;
        const category = product.category;
        const expenseType = product.expenseType || '';
        const startPrice = product.startPrice.toFixed(2);
        const currentPrice = product.currentPrice.toFixed(2);
        const weight = product.weight.toFixed(1);
        const frequency = product.frequency || 'monthly';
        const quantityValue = product.quantityValue || '';
        const quantityUnit = product.quantityUnit || '';
        const pricePerUnit = product.pricePerUnit ? product.pricePerUnit.toFixed(2) : '';
        const createdAt = new Date(product.createdAt).toLocaleDateString('de-DE');
        
        return `${name},${category},${expenseType},${startPrice},${currentPrice},${weight},${frequency},${quantityValue},${quantityUnit},${pricePerUnit},${createdAt}`;
      }).join('\n');

      const csvContent = header + rows;
      
      // Save to file
      const fileName = `meineinflation_export_${new Date().toISOString().split('T')[0]}.csv`;
      const fileUri = FileSystem.documentDirectory + fileName;
      
      await FileSystem.writeAsStringAsync(fileUri, csvContent, {
        encoding: FileSystem.EncodingType.UTF8,
      });

      // Share the file
      const canShare = await Sharing.isAvailableAsync();
      if (canShare) {
        await Sharing.shareAsync(fileUri, {
          mimeType: 'text/csv',
          dialogTitle: 'Ausgaben exportieren',
        });
      } else {
        Alert.alert('Erfolg', `Daten exportiert nach:\n${fileUri}`);
      }
      
    } catch (error) {
      console.error('Export error:', error);
      Alert.alert('Fehler', 'Export fehlgeschlagen. Bitte versuche es erneut.');
    }
  };

  const handleImportCSV = async () => {
    // Premium check
    if (!isPremium) {
      if (isFreePremiumPeriod()) {
        Alert.alert(
          'Premium-Feature',
          'CSV Import ist ein Premium-Feature.\n\nAktiviere Premium in den Einstellungen, um kostenlosen Zugriff zu erhalten!',
          [
            { text: 'Abbrechen', style: 'cancel' },
            { text: 'Zu Einstellungen', onPress: () => navigation.navigate('Settings') }
          ]
        );
      } else {
        navigation.navigate('Premium');
      }
      return;
    }

    try {
      // Pick CSV file
      const result = await DocumentPicker.getDocumentAsync({
        type: 'text/comma-separated-values',
        copyToCacheDirectory: true,
      });

      if (result.canceled) {
        return;
      }

      // Read file content
      const fileUri = result.assets[0].uri;
      const csvContent = await FileSystem.readAsStringAsync(fileUri, {
        encoding: FileSystem.EncodingType.UTF8,
      });

      // Parse CSV
      const lines = csvContent.split('\n').filter(line => line.trim() !== '');
      
      if (lines.length < 2) {
        Alert.alert('Fehler', 'Die CSV-Datei ist leer oder ungültig.');
        return;
      }

      // Skip header row
      const dataLines = lines.slice(1);
      
      const validProducts = [];
      const errors = [];

      for (let i = 0; i < dataLines.length; i++) {
        const line = dataLines[i];
        
        // Parse CSV line properly (handle quoted strings with embedded commas)
        const fields = [];
        let currentField = '';
        let insideQuotes = false;
        
        for (let j = 0; j < line.length; j++) {
          const char = line[j];
          const nextChar = line[j + 1];
          
          if (char === '"') {
            if (insideQuotes && nextChar === '"') {
              // Escaped quote ("")
              currentField += '"';
              j++; // Skip next quote
            } else {
              // Toggle quote state
              insideQuotes = !insideQuotes;
            }
          } else if (char === ',' && !insideQuotes) {
            // Field separator
            fields.push(currentField.trim());
            currentField = '';
          } else {
            currentField += char;
          }
        }
        // Add last field
        fields.push(currentField.trim());
        
        // Backward compatibility: Accept both old (7 fields) and new (10 fields) format
        if (fields.length < 6) {
          errors.push(`Zeile ${i + 2}: Ungültiges Format (zu wenig Felder)`);
          continue;
        }

        const name = fields[0].trim();
        const category = fields[1].trim();
        const rawExpenseType = fields[2].trim();
        const startPrice = parseFloat(fields[3]);
        const currentPrice = parseFloat(fields[4]);
        const weight = parseFloat(fields[5]);
        
        // Validate and normalize expenseType
        let expenseType = undefined;
        if (rawExpenseType) {
          // Check if it's a valid ID directly
          if (VALID_EXPENSE_TYPE_IDS.includes(rawExpenseType)) {
            expenseType = rawExpenseType;
          } else if (LEGACY_SUBCATEGORY_MAP[rawExpenseType]) {
            // Map legacy/display names to valid IDs
            expenseType = LEGACY_SUBCATEGORY_MAP[rawExpenseType];
          }
          // If not valid, expenseType stays undefined (safe fallback)
        }
        
        // Detect CSV format: Legacy (10 columns) vs New (11 columns with frequency)
        let frequency = 'monthly';
        let quantityValue = null;
        let quantityUnit = null;
        let pricePerUnit = null;

        if (fields.length >= 7) {
          const field6 = fields[6].trim();
          
          // Check if field6 is a frequency (supports German and English)
          const normalizedFreq = FREQUENCY_MAP[field6.toLowerCase()];
          if (normalizedFreq) {
            // New format with frequency
            frequency = normalizedFreq;
            
            if (fields.length >= 8 && fields[7].trim() !== '') {
              quantityValue = parseFloat(fields[7]);
            }
            if (fields.length >= 9 && fields[8].trim() !== '') {
              quantityUnit = fields[8].trim();
            }
            if (fields.length >= 10 && fields[9].trim() !== '') {
              pricePerUnit = parseFloat(fields[9]);
            }
          } else {
            // Legacy format without frequency (quantity is in field 6)
            if (field6 !== '') {
              quantityValue = parseFloat(field6);
            }
            if (fields.length >= 8 && fields[7].trim() !== '') {
              quantityUnit = fields[7].trim();
            }
            if (fields.length >= 9 && fields[8].trim() !== '') {
              pricePerUnit = parseFloat(fields[8]);
            }
          }
        }

        // Validate
        if (!name || !category) {
          errors.push(`Zeile ${i + 2}: Name oder Kategorie fehlt`);
          continue;
        }

        if (isNaN(startPrice) || isNaN(currentPrice) || isNaN(weight)) {
          errors.push(`Zeile ${i + 2}: Ungültige Zahlen`);
          continue;
        }

        if (weight < 0 || weight > 200) {
          errors.push(`Zeile ${i + 2}: Gewichtung muss zwischen 0 und 200% liegen`);
          continue;
        }

        validProducts.push({
          name,
          category,
          expenseType: expenseType || undefined,
          startPrice,
          currentPrice,
          weight,
          frequency,
          ...(quantityValue && {
            quantityValue,
            quantityUnit,
            pricePerUnit,
          }),
          createdAt: new Date().toISOString(),
        });
      }

      if (validProducts.length === 0) {
        Alert.alert(
          'Import fehlgeschlagen',
          errors.length > 0
            ? `Fehler gefunden:\n${errors.slice(0, 5).join('\n')}${errors.length > 5 ? `\n... und ${errors.length - 5} weitere` : ''}`
            : 'Die CSV-Datei enthält keine gültigen Daten.'
        );
        return;
      }

      // Show preview and ask for confirmation
      const previewText = validProducts.slice(0, 3).map(p => 
        `• ${p.name} (${p.category})`
      ).join('\n');

      Alert.alert(
        'Import bestätigen',
        `${validProducts.length} Ausgaben gefunden:\n\n${previewText}${validProducts.length > 3 ? '\n...' : ''}\n\nMöchtest du diese importieren?`,
        [
          { text: 'Abbrechen', style: 'cancel' },
          {
            text: 'Importieren',
            onPress: () => {
              // Ask about duplicates
              Alert.alert(
                'Duplikate überschreiben?',
                'Sollen bestehende Ausgaben mit gleichem Namen überschrieben werden?',
                [
                  {
                    text: 'Nein, überspringen',
                    onPress: () => importProducts(validProducts, false),
                  },
                  {
                    text: 'Ja, überschreiben',
                    onPress: () => importProducts(validProducts, true),
                    style: 'destructive',
                  },
                ]
              );
            },
          },
        ]
      );
      
    } catch (error) {
      console.error('Import error:', error);
      Alert.alert('Fehler', 'Import fehlgeschlagen. Bitte überprüfe das Dateiformat.');
    }
  };

  const importProducts = async (products, allowOverwrite) => {
    try {
      const existingProducts = await getProducts();
      const existingByName = new Map(
        existingProducts.map(p => [p.name.toLowerCase(), p])
      );
      
      let imported = 0;
      let updated = 0;
      let skipped = 0;

      for (const product of products) {
        const nameLower = product.name.toLowerCase();
        const existing = existingByName.get(nameLower);
        
        if (existing) {
          if (allowOverwrite) {
            // Update existing product (including new quantity and frequency fields)
            await updateProduct({
              ...existing,
              category: product.category,
              expenseType: product.expenseType,
              startPrice: product.startPrice,
              currentPrice: product.currentPrice,
              weight: product.weight,
              frequency: product.frequency,
              ...(product.quantityValue && {
                quantityValue: product.quantityValue,
                quantityUnit: product.quantityUnit,
                pricePerUnit: product.pricePerUnit,
              }),
              updatedAt: new Date().toISOString(),
            });
            updated++;
          } else {
            // Skip duplicates
            skipped++;
          }
        } else {
          // Add new product
          await addProduct(product);
          imported++;
        }
      }

      // Reload settings and notify all screens to refresh products
      await loadSettings();
      emitProductsRefresh();

      Alert.alert(
        'Import erfolgreich!',
        `✅ ${imported} neue Ausgaben importiert${updated > 0 ? `\n🔄 ${updated} bestehende aktualisiert` : ''}${skipped > 0 ? `\n⏭️ ${skipped} übersprungen` : ''}`,
        [{ text: 'OK' }]
      );
    } catch (error) {
      console.error('Error importing products:', error);
      Alert.alert('Fehler', 'Beim Importieren ist ein Fehler aufgetreten.');
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, isDarkMode && styles.containerDark]}>
        <Text style={[styles.loadingText, isDarkMode && styles.textDark]}>Laden...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={[styles.container, isDarkMode && styles.containerDark]}>
      <View style={styles.content}>
        {/* Premium Info Banner */}
        {!isPremium && (
          <View style={[styles.premiumBanner, isDarkMode && styles.premiumBannerDark]}>
            <Ionicons name="lock-closed" size={20} color="#FF6B6B" />
            <Text style={[styles.premiumBannerText, isDarkMode && styles.textDark]}>
              {isFreePremiumPeriod()
                ? 'CSV Import ist ein Premium-Feature. Aktiviere Premium in den Einstellungen!'
                : 'CSV Import ist ein Premium-Feature. Mit einem Abo erhältst du Zugriff.'}
            </Text>
          </View>
        )}

        {/* Section: CSV Export */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, isDarkMode && styles.textDark]}>Daten exportieren</Text>
          <Text style={[styles.sectionDescription, isDarkMode && styles.textSecondaryDark]}>
            Exportiere alle deine Ausgaben als CSV-Datei zum Backup oder zur Weiterverarbeitung.
          </Text>
          
          <TouchableOpacity
            style={[styles.button, styles.exportButton]}
            onPress={handleExportCSV}
          >
            <Ionicons name="download-outline" size={20} color="#FFFFFF" />
            <Text style={styles.buttonText}>CSV-Datei exportieren</Text>
          </TouchableOpacity>
        </View>

        {/* Section: CSV Import */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, isDarkMode && styles.textDark]}>Daten importieren</Text>
          <Text style={[styles.sectionDescription, isDarkMode && styles.textSecondaryDark]}>
            Importiere eine CSV-Datei mit deinen Ausgaben. {!isPremium && '(Premium-Feature)'}
          </Text>
          
          <TouchableOpacity
            style={[
              styles.button,
              styles.importButton,
              !isPremium && styles.buttonLocked,
            ]}
            onPress={handleImportCSV}
          >
            <Ionicons 
              name={isPremium ? "cloud-upload-outline" : "lock-closed"} 
              size={20} 
              color={isPremium ? "#FFFFFF" : "#999999"} 
            />
            <Text style={[styles.buttonText, !isPremium && styles.buttonTextLocked]}>
              CSV-Datei importieren
            </Text>
          </TouchableOpacity>
        </View>

        {/* Info Section */}
        <View style={[styles.infoBox, isDarkMode && styles.infoBoxDark]}>
          <Ionicons name="information-circle-outline" size={20} color="#2196F3" />
          <View style={styles.infoTextContainer}>
            <Text style={[styles.infoText, isDarkMode && styles.textDark]}>
              <Text style={styles.infoTextBold}>CSV-Format:</Text> Name, Kategorie, Unterkategorie, Startpreis, Aktueller Preis, Gewichtung, Frequenz, Menge, Einheit, Preis/Einheit, Erstellt am
            </Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  containerDark: {
    backgroundColor: '#121212',
  },
  content: {
    padding: 20,
  },
  loadingText: {
    textAlign: 'center',
    marginTop: 20,
    fontSize: 16,
    color: '#666666',
  },
  
  // Premium Banner
  premiumBanner: {
    backgroundColor: '#FFF3E0',
    borderRadius: 8,
    padding: 12,
    marginBottom: 20,
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  premiumBannerDark: {
    backgroundColor: '#2a1f1a',
  },
  premiumBannerText: {
    flex: 1,
    marginLeft: 10,
    fontSize: 14,
    color: '#333333',
    lineHeight: 20,
  },
  
  // Sections
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333333',
    marginBottom: 8,
  },
  sectionDescription: {
    fontSize: 14,
    color: '#666666',
    marginBottom: 12,
    lineHeight: 20,
  },
  
  // Buttons
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
    gap: 8,
  },
  exportButton: {
    backgroundColor: '#4CAF50',
  },
  importButton: {
    backgroundColor: '#2196F3',
  },
  buttonLocked: {
    backgroundColor: '#CCCCCC',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  buttonTextLocked: {
    color: '#999999',
  },
  
  // Info Box
  infoBox: {
    backgroundColor: '#E3F2FD',
    borderRadius: 8,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: 8,
  },
  infoBoxDark: {
    backgroundColor: '#1a2730',
  },
  infoTextContainer: {
    flex: 1,
    marginLeft: 10,
  },
  infoText: {
    fontSize: 13,
    color: '#333333',
    lineHeight: 18,
  },
  infoTextBold: {
    fontWeight: '600',
  },
  
  // Dark Mode Text
  textDark: {
    color: '#FFFFFF',
  },
  textSecondaryDark: {
    color: '#AAAAAA',
  },
});
