import { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Switch } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { getSettings, saveSettings, getProducts, addProduct, updateProduct } from '../services/database';
import { scheduleMonthlyNotification, cancelMonthlyNotification, requestNotificationPermissions } from '../services/notifications';
import { emitProductsRefresh } from '../services/eventBus';
import { useTheme } from '../contexts/ThemeContext';
import { CATEGORIES } from '../types';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as DocumentPicker from 'expo-document-picker';
import i18n from '../utils/i18n';

export default function SettingsScreen({ navigation }) {
  const [settings, setSettings] = useState({
    isPremium: false,
    hasCompletedOnboarding: true,
    selectedCategories: [],
    language: 'de',
    notificationsEnabled: true,
    country: 'AT',
    bitcoinStandard: false,
  });
  const { isDark, themeMode, setTheme } = useTheme();

  const loadSettings = async () => {
    try {
      const userSettings = await getSettings();
      setSettings(userSettings);
    } catch (error) {
      console.error('Error loading settings:', error);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadSettings();
    }, [])
  );

  const toggleNotifications = async () => {
    const newValue = !settings.notificationsEnabled;
    
    if (newValue) {
      const hasPermission = await requestNotificationPermissions();
      if (!hasPermission) {
        Alert.alert(
          'Berechtigungen erforderlich',
          'Bitte erlaube Benachrichtigungen in den System-Einstellungen.'
        );
        return;
      }
      await scheduleMonthlyNotification();
    } else {
      await cancelMonthlyNotification();
    }
    
    const newSettings = {
      ...settings,
      notificationsEnabled: newValue,
    };
    setSettings(newSettings);
    await saveSettings(newSettings);
  };

  const setCountry = async (newCountry) => {
    if (newCountry === settings.country) return;
    
    const newSettings = {
      ...settings,
      country: newCountry,
    };
    setSettings(newSettings);
    await saveSettings(newSettings);
    
    Alert.alert(
      'Land geändert',
      `Die offiziellen Inflationsdaten werden nun von ${newCountry === 'AT' ? 'Statistik Austria' : 'Destatis (Deutschland)'} abgerufen.`
    );
  };

  const toggleBitcoinMode = async () => {
    const newValue = !settings.bitcoinStandard;
    
    const newSettings = {
      ...settings,
      bitcoinStandard: newValue,
    };
    setSettings(newSettings);
    await saveSettings(newSettings);
    
    Alert.alert(
      newValue ? '₿ Bitcoin-Standard aktiviert' : 'Euro-Ansicht aktiviert',
      newValue 
        ? 'Alle Preise werden jetzt in Satoshis angezeigt. Die Inflation wird basierend auf Bitcoin berechnet.'
        : 'Alle Preise werden wieder in Euro angezeigt.'
    );
  };

  const toggleCategory = async (categoryId) => {
    const currentSelected = settings.selectedCategories || [];
    const isSelected = currentSelected.includes(categoryId);
    
    let newSelected;
    if (isSelected) {
      newSelected = currentSelected.filter(id => id !== categoryId);
    } else {
      newSelected = [...currentSelected, categoryId];
    }
    
    const newSettings = {
      ...settings,
      selectedCategories: newSelected,
    };
    setSettings(newSettings);
    await saveSettings(newSettings);
    emitProductsRefresh();
  };

  const handleUpgrade = () => {
    Alert.alert(
      i18n.t('settings.upgradeToPremium'),
      `Premium Features:\n\n• ${i18n.t('settings.unlimitedProducts')}\n• ${i18n.t('settings.barcodeScanner')}\n• ${i18n.t('settings.advancedCharts')}\n• ${i18n.t('settings.exportPDF')}\n• ${i18n.t('settings.personalizedTips')}\n\n${i18n.t('settings.pricePerYear')}`,
      [
        { text: i18n.t('common.cancel'), style: 'cancel' },
        { 
          text: 'Jetzt upgraden', 
          onPress: async () => {
            const newSettings = { ...settings, isPremium: true };
            setSettings(newSettings);
            await saveSettings(newSettings);
            Alert.alert('Erfolg', 'Premium aktiviert! (Demo-Modus)');
          }
        },
      ]
    );
  };

  const handleExportCSV = async () => {
    try {
      const products = await getProducts();
      
      if (products.length === 0) {
        Alert.alert('Keine Daten', 'Du hast noch keine Ausgaben zum Exportieren.');
        return;
      }

      // CSV Header (with quantity and frequency fields)
      const header = 'Name,Kategorie,Unterkategorie,Startpreis (€),Aktueller Preis (€),Gewichtung (%),Frequenz,Menge,Einheit,Preis/Einheit (€),Erstellt am\n';
      
      // CSV Rows
      const rows = products.map(product => {
        const name = `"${product.name.replace(/"/g, '""')}"`;
        const category = product.category;
        const subCategory = product.subCategory || '';
        const startPrice = product.startPrice.toFixed(2);
        const currentPrice = product.currentPrice.toFixed(2);
        const weight = product.weight.toFixed(1);
        const frequency = product.frequency || 'monthly';
        const quantityValue = product.quantityValue || '';
        const quantityUnit = product.quantityUnit || '';
        const pricePerUnit = product.pricePerUnit ? product.pricePerUnit.toFixed(2) : '';
        const createdAt = new Date(product.createdAt).toLocaleDateString('de-DE');
        
        return `${name},${category},${subCategory},${startPrice},${currentPrice},${weight},${frequency},${quantityValue},${quantityUnit},${pricePerUnit},${createdAt}`;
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
        const subCategory = fields[2].trim();
        const startPrice = parseFloat(fields[3]);
        const currentPrice = parseFloat(fields[4]);
        const weight = parseFloat(fields[5]);
        
        // Detect CSV format: Legacy (10 columns) vs New (11 columns with frequency)
        // Old: Name,Kategorie,Unterkategorie,Start,Current,Weight,Quantity,Unit,PPU,Created
        // New: Name,Kategorie,Unterkategorie,Start,Current,Weight,Frequency,Quantity,Unit,PPU,Created
        const hasFrequencyColumn = fields.length >= 11;
        
        let frequency, quantityValue, quantityUnit, pricePerUnit;
        if (hasFrequencyColumn) {
          // New format with frequency column
          frequency = fields[6] && ['monthly', 'quarterly', 'yearly'].includes(fields[6].trim()) 
            ? fields[6].trim() 
            : 'monthly';
          quantityValue = fields[7] ? parseFloat(fields[7]) : null;
          quantityUnit = fields[8] ? fields[8].trim() : null;
          pricePerUnit = fields[9] ? parseFloat(fields[9]) : null;
        } else {
          // Legacy format without frequency column (default to monthly)
          frequency = 'monthly';
          quantityValue = fields[6] ? parseFloat(fields[6]) : null;
          quantityUnit = fields[7] ? fields[7].trim() : null;
          pricePerUnit = fields[8] ? parseFloat(fields[8]) : null;
        }

        // Validate required fields
        if (!name || !category) {
          errors.push(`Zeile ${i + 2}: Name und Kategorie sind Pflichtfelder`);
          continue;
        }

        if (isNaN(startPrice) || isNaN(currentPrice) || isNaN(weight)) {
          errors.push(`Zeile ${i + 2}: Ungültige Zahlen bei ${name}`);
          continue;
        }

        if (startPrice <= 0 || currentPrice <= 0) {
          errors.push(`Zeile ${i + 2}: Preise müssen > 0 sein bei ${name}`);
          continue;
        }

        if (weight < 0) {
          errors.push(`Zeile ${i + 2}: Gewichtung muss >= 0 sein bei ${name}`);
          continue;
        }
        
        // Validate quantity fields if present
        if (quantityValue !== null && (isNaN(quantityValue) || quantityValue <= 0)) {
          errors.push(`Zeile ${i + 2}: Ungültige Menge bei ${name}`);
          continue;
        }

        validProducts.push({
          name,
          category,
          subCategory: subCategory || undefined,
          startPrice,
          currentPrice,
          weight,
          frequency,
          ...(quantityValue && { quantityValue, quantityUnit, pricePerUnit }),
        });
      }

      if (validProducts.length === 0) {
        Alert.alert(
          'Import fehlgeschlagen',
          errors.length > 0 
            ? `Keine gültigen Einträge gefunden.\n\n${errors.slice(0, 3).join('\n')}`
            : 'Die CSV-Datei enthält keine gültigen Daten.'
        );
        return;
      }

      // Ask user about duplicates
      Alert.alert(
        'Daten importieren?',
        `${validProducts.length} gültige Ausgaben gefunden.\n${errors.length > 0 ? `\n⚠️ ${errors.length} Fehler werden übersprungen.` : ''}\n\nWie sollen bestehende Ausgaben behandelt werden?`,
        [
          { text: 'Abbrechen', style: 'cancel' },
          {
            text: 'Nur neue hinzufügen',
            onPress: () => importProducts(validProducts, false),
          },
          {
            text: 'Alle importieren',
            onPress: () => importProducts(validProducts, true),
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
              subCategory: product.subCategory,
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

  return (
    <ScrollView style={[styles.container, isDark && styles.containerDark]}>
      <View style={styles.section}>
        <View style={[styles.settingItem, isDark && styles.settingItemDark]}>
          <Text style={[styles.settingLabel, isDark && styles.textDark]}>
            Design
          </Text>
          
          <View style={styles.themeSelectionRow}>
            <TouchableOpacity onPress={() => setTheme('light')}>
              <Text style={[
                styles.themeOption,
                isDark && styles.textDark,
                themeMode === 'light' && styles.themeOptionActive
              ]}>
                Hell
              </Text>
            </TouchableOpacity>
            
            <Text style={[styles.themeSeparator, isDark && styles.textDark]}>|</Text>
            
            <TouchableOpacity onPress={() => setTheme('auto')}>
              <Text style={[
                styles.themeOption,
                isDark && styles.textDark,
                themeMode === 'auto' && styles.themeOptionActive
              ]}>
                Auto
              </Text>
            </TouchableOpacity>
            
            <Text style={[styles.themeSeparator, isDark && styles.textDark]}>|</Text>
            
            <TouchableOpacity onPress={() => setTheme('dark')}>
              <Text style={[
                styles.themeOption,
                isDark && styles.textDark,
                themeMode === 'dark' && styles.themeOptionActive
              ]}>
                Dunkel
              </Text>
            </TouchableOpacity>
          </View>
        </View>
        
        <View style={[styles.settingItem, isDark && styles.settingItemDark]}>
          <Text style={[styles.settingLabel, isDark && styles.textDark]}>
            Land
          </Text>
          
          <View style={styles.countrySelectionRow}>
            <TouchableOpacity onPress={() => setCountry('AT')}>
              <Text style={[
                styles.countryOption,
                isDark && styles.textDark,
                settings.country === 'AT' && styles.countryOptionActive
              ]}>
                AT
              </Text>
            </TouchableOpacity>
            
            <Text style={[styles.countrySeparator, isDark && styles.textDark]}>|</Text>
            
            <TouchableOpacity onPress={() => setCountry('DE')}>
              <Text style={[
                styles.countryOption,
                isDark && styles.textDark,
                settings.country === 'DE' && styles.countryOptionActive
              ]}>
                DE
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, isDark && styles.textDark]}>
          Sichtbare Kategorien
        </Text>
        <Text style={[styles.sectionSubtitle, isDark && styles.textDarkMuted]}>
          Wähle, welche Kategorien du verwenden möchtest
        </Text>
        
        {CATEGORIES.map((category) => {
          const isSelected = (settings.selectedCategories || []).length === 0 || 
                            (settings.selectedCategories || []).includes(category.id);
          
          return (
            <TouchableOpacity
              key={category.id}
              style={[styles.categoryItem, isDark && styles.categoryItemDark]}
              onPress={() => toggleCategory(category.id)}
            >
              <View style={styles.categoryItemLeft}>
                <Ionicons 
                  name={category.iconName} 
                  size={24} 
                  color={category.color}
                  style={styles.categoryIcon}
                />
                <Text style={[styles.categoryName, isDark && styles.textDark]}>
                  {category.name}
                </Text>
              </View>
              
              <Ionicons 
                name={isSelected ? 'checkmark-circle' : 'ellipse-outline'} 
                size={24} 
                color={isSelected ? '#4CAF50' : '#ccc'}
              />
            </TouchableOpacity>
          );
        })}
        
        <View style={[styles.infoBanner, isDark && styles.infoBannerDark, { marginTop: 12 }]}>
          <Ionicons name="information-circle" size={20} color="#2196F3" />
          <Text style={[styles.infoBannerText, isDark && styles.textDark]}>
            Nicht ausgewählte Kategorien werden im Dashboard und in den Ausgaben ausgeblendet. Wenn du keine Kategorie auswählst, werden alle angezeigt.
          </Text>
        </View>
      </View>

      <View style={styles.section}>
        <View style={[styles.settingItem, isDark && styles.settingItemDark]}>
          <View style={styles.settingLabelContainer}>
            <Text style={[styles.settingLabel, isDark && styles.textDark]}>
              Bitcoin-Standard
            </Text>
            <Text style={[styles.settingSubtitle, isDark && styles.textDarkMuted]}>
              Preise in Satoshis anzeigen
            </Text>
          </View>
          <Switch
            value={settings.bitcoinStandard}
            onValueChange={toggleBitcoinMode}
            trackColor={{ false: '#ccc', true: '#ccc' }}
            thumbColor={settings.bitcoinStandard ? '#F7931A' : '#f4f3f4'}
          />
        </View>
        
        <View style={[styles.settingItem, isDark && styles.settingItemDark]}>
          <Text style={[styles.settingLabel, isDark && styles.textDark]}>
            Monatliche Erinnerungen
          </Text>
          <Switch
            value={settings.notificationsEnabled}
            onValueChange={toggleNotifications}
            trackColor={{ false: '#ccc', true: '#FF6B6B' }}
          />
        </View>
        
        <View style={[styles.settingItem, isDark && styles.settingItemDark]}>
          <View style={styles.settingLabelContainer}>
            <Text style={[styles.settingLabel, isDark && styles.textDark]}>
              Premium Features aktivieren
            </Text>
            <Text style={[styles.settingSubtitle, isDark && styles.textDarkMuted]}>
              Nur während der Testphase
            </Text>
          </View>
          <Switch
            value={settings.isPremium}
            onValueChange={async () => {
              const newValue = !settings.isPremium;
              const newSettings = { ...settings, isPremium: newValue };
              setSettings(newSettings);
              await saveSettings(newSettings);
              Alert.alert(
                newValue ? '✨ Premium aktiviert' : 'Premium deaktiviert',
                newValue 
                  ? 'Du hast jetzt Zugriff auf erweiterte Statistiken!\n\nGehe zum Dashboard und tippe auf "Erweiterte Statistiken".'
                  : 'Premium-Features wurden deaktiviert.'
              );
            }}
            trackColor={{ false: '#ccc', true: '#999' }}
            thumbColor={settings.isPremium ? '#666' : '#f4f3f4'}
          />
        </View>
        
        <View style={[styles.infoBanner, isDark && styles.infoBannerDark]}>
          <Ionicons name="information-circle" size={20} color="#2196F3" />
          <Text style={[styles.infoBannerText, isDark && styles.textDark]}>
            Während der Beta-Phase ist die gesamte App komplett kostenlos. Premium-Features kannst du jederzeit mit dem Schalter oben aktivieren.
          </Text>
        </View>
      </View>

      <View style={styles.section}>
        <TouchableOpacity 
          style={[styles.exportButton, isDark && styles.exportButtonDark]}
          onPress={handleExportCSV}
        >
          <View style={styles.exportButtonContent}>
            <Ionicons name="download-outline" size={24} color="#FF6B6B" style={styles.exportIcon} />
            <View style={styles.exportTextContainer}>
              <Text style={[styles.exportButtonTitle, isDark && styles.textDark]}>
                Daten exportieren (CSV)
              </Text>
              <Text style={[styles.exportButtonSubtitle, isDark && styles.textDarkMuted]}>
                Alle Ausgaben als Tabelle herunterladen
              </Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={24} color={isDark ? '#666' : '#999'} />
        </TouchableOpacity>

        <TouchableOpacity 
          style={[
            styles.exportButton, 
            isDark && styles.exportButtonDark, 
            !settings.isPremium && styles.exportButtonLocked,
            { marginTop: 10 }
          ]}
          onPress={() => {
            if (!settings.isPremium) {
              Alert.alert(
                '🔒 Premium-Feature',
                'CSV Import ist ein Premium-Feature.\n\nAktiviere Premium in den Einstellungen, um während der Beta-Phase kostenlosen Zugriff zu erhalten!',
                [{ text: 'OK' }]
              );
              return;
            }
            handleImportCSV();
          }}
        >
          <View style={styles.exportButtonContent}>
            <Ionicons 
              name={settings.isPremium ? "cloud-upload-outline" : "lock-closed"} 
              size={24} 
              color={settings.isPremium ? "#4CAF50" : "#999"} 
              style={styles.exportIcon} 
            />
            <View style={styles.exportTextContainer}>
              <Text style={[
                styles.exportButtonTitle, 
                isDark && styles.textDark,
                !settings.isPremium && styles.exportButtonTitleLocked
              ]}>
                Daten importieren (CSV) {!settings.isPremium && '🔒'}
              </Text>
              <Text style={[styles.exportButtonSubtitle, isDark && styles.textDarkMuted]}>
                CSV-Datei hochladen und Ausgaben automatisch eintragen
              </Text>
            </View>
          </View>
          <Ionicons 
            name="chevron-forward" 
            size={24} 
            color={!settings.isPremium ? '#ccc' : (isDark ? '#666' : '#999')} 
          />
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <TouchableOpacity 
          style={[styles.helpButton, isDark && styles.helpButtonDark]}
          onPress={() => navigation.navigate('Help')}
        >
          <View style={styles.helpButtonContent}>
            <Ionicons name="help-circle" size={24} color="#FF6B6B" style={styles.helpIcon} />
            <View style={styles.helpTextContainer}>
              <Text style={[styles.helpButtonTitle, isDark && styles.textDark]}>
                Hilfe & Tipps
              </Text>
              <Text style={[styles.helpButtonSubtitle, isDark && styles.textDarkMuted]}>
                Alles über Gewichtung, Tracking & mehr
              </Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={24} color={isDark ? '#666' : '#999'} />
        </TouchableOpacity>
      </View>

      {/* Premium Features Sektion ausgeblendet für Testphase */}
      {/* <View style={styles.section}>
        <Text style={[styles.sectionTitle, isDark && styles.textDark]}>
          {i18n.t('settings.premiumFeatures')}
        </Text>
        
        <View style={[styles.featureItem, isDark && styles.featureItemDark]}>
          <Text style={[styles.featureIcon, !settings.isPremium && styles.featureLocked]}>
            {settings.isPremium ? '✓' : '🔒'}
          </Text>
          <Text style={[styles.featureText, isDark && styles.textDark, !settings.isPremium && styles.featureLocked]}>
            {i18n.t('settings.unlimitedProducts')}
          </Text>
        </View>
        
        <View style={[styles.featureItem, isDark && styles.featureItemDark]}>
          <Text style={[styles.featureIcon, !settings.isPremium && styles.featureLocked]}>
            {settings.isPremium ? '✓' : '🔒'}
          </Text>
          <Text style={[styles.featureText, isDark && styles.textDark, !settings.isPremium && styles.featureLocked]}>
            {i18n.t('settings.barcodeScanner')}
          </Text>
        </View>
        
        <View style={[styles.featureItem, isDark && styles.featureItemDark]}>
          <Text style={[styles.featureIcon, !settings.isPremium && styles.featureLocked]}>
            {settings.isPremium ? '✓' : '🔒'}
          </Text>
          <Text style={[styles.featureText, isDark && styles.textDark, !settings.isPremium && styles.featureLocked]}>
            {i18n.t('settings.advancedCharts')}
          </Text>
        </View>
        
        <View style={[styles.featureItem, isDark && styles.featureItemDark]}>
          <Text style={[styles.featureIcon, !settings.isPremium && styles.featureLocked]}>
            {settings.isPremium ? '✓' : '🔒'}
          </Text>
          <Text style={[styles.featureText, isDark && styles.textDark, !settings.isPremium && styles.featureLocked]}>
            {i18n.t('settings.exportPDF')}
          </Text>
        </View>
        
        <View style={[styles.featureItem, isDark && styles.featureItemDark]}>
          <Text style={[styles.featureIcon, !settings.isPremium && styles.featureLocked]}>
            {settings.isPremium ? '✓' : '🔒'}
          </Text>
          <Text style={[styles.featureText, isDark && styles.textDark, !settings.isPremium && styles.featureLocked]}>
            {i18n.t('settings.personalizedTips')}
          </Text>
        </View>
      </View>

      {!settings.isPremium && (
        <TouchableOpacity style={styles.upgradeButton} onPress={handleUpgrade}>
          <Text style={styles.upgradeButtonText}>
            {i18n.t('settings.upgradeToPremium')}
          </Text>
        </TouchableOpacity>
      )} */}

      <View style={styles.footer}>
        <Text style={[styles.footerText, isDark && styles.textDark]}>
          MeineInflation v1.0.0
        </Text>
        <Text style={[styles.footerText, isDark && styles.textDark]}>
          © 2025
        </Text>
      </View>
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
  premiumBanner: {
    backgroundColor: '#FFD700',
    padding: 20,
    margin: 20,
    borderRadius: 15,
    alignItems: 'center',
  },
  premiumBannerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  premiumBannerSubtitle: {
    fontSize: 16,
    color: '#666',
  },
  premiumActive: {
    backgroundColor: '#4CAF50',
    padding: 15,
    margin: 20,
    borderRadius: 10,
    alignItems: 'center',
  },
  premiumActiveDark: {
    backgroundColor: '#2d5f2d',
  },
  premiumActiveText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
  },
  section: {
    marginTop: 20,
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 26,
    fontWeight: '600',
    color: '#333',
    marginBottom: 10,
  },
  textDark: {
    color: '#e0e0e0',
  },
  settingItem: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 15,
    marginBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  settingItemDark: {
    backgroundColor: '#1e1e1e',
  },
  settingLabel: {
    fontSize: 17,
    color: '#333',
  },
  settingLabelContainer: {
    flex: 1,
  },
  settingSubtext: {
    fontSize: 14,
    color: '#999',
    marginTop: 2,
  },
  settingSubtitle: {
    fontSize: 13,
    color: '#999',
    marginTop: 2,
  },
  textDarkMuted: {
    color: '#666',
  },
  settingValue: {
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
  },
  featureItem: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 15,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  featureItemDark: {
    backgroundColor: '#1e1e1e',
  },
  featureIcon: {
    fontSize: 20,
    marginRight: 10,
  },
  featureText: {
    fontSize: 16,
    color: '#333',
  },
  featureLocked: {
    opacity: 0.5,
  },
  upgradeButton: {
    backgroundColor: '#FF6B6B',
    margin: 20,
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  upgradeButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  footer: {
    padding: 20,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 14,
    color: '#999',
    marginBottom: 5,
  },
  themeSelectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  themeOption: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
    paddingHorizontal: 4,
  },
  themeOptionActive: {
    color: '#FF6B6B',
    fontWeight: 'bold',
  },
  themeSeparator: {
    fontSize: 14,
    color: '#ccc',
  },
  countrySelectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  countryOption: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  countryOptionActive: {
    color: '#FF6B6B',
    fontWeight: 'bold',
  },
  countrySeparator: {
    fontSize: 14,
    color: '#ccc',
  },
  helpButton: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  helpButtonDark: {
    backgroundColor: '#1e1e1e',
  },
  helpButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  helpIcon: {
    marginRight: 12,
  },
  helpTextContainer: {
    flex: 1,
  },
  helpButtonTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  helpButtonSubtitle: {
    fontSize: 14,
    color: '#666',
  },
  textDarkMuted: {
    color: '#999',
  },
  exportButton: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  exportButtonDark: {
    backgroundColor: '#1e1e1e',
  },
  exportButtonLocked: {
    opacity: 0.6,
  },
  exportButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  exportIcon: {
    marginRight: 12,
  },
  exportTextContainer: {
    flex: 1,
  },
  exportButtonTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  exportButtonTitleLocked: {
    color: '#999',
  },
  exportButtonSubtitle: {
    fontSize: 14,
    color: '#666',
  },
  premiumBadge: {
    fontSize: 14,
    color: '#FFD700',
    fontWeight: '600',
  },
  infoBanner: {
    backgroundColor: '#E3F2FD',
    borderRadius: 8,
    padding: 12,
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  infoBannerDark: {
    backgroundColor: '#1a2730',
  },
  infoBannerText: {
    fontSize: 13,
    color: '#333',
    marginLeft: 8,
    flex: 1,
    lineHeight: 18,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: '#999',
    marginBottom: 12,
  },
  categoryItem: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  categoryItemDark: {
    backgroundColor: '#1e1e1e',
  },
  categoryItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  categoryIcon: {
    marginRight: 12,
  },
  categoryName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
  },
});
