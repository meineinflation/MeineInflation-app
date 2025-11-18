import { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, useColorScheme, Alert, Switch } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { getSettings, saveSettings } from '../services/database';
import { scheduleMonthlyNotification, cancelMonthlyNotification, requestNotificationPermissions } from '../services/notifications';
import i18n from '../utils/i18n';

export default function SettingsScreen({ navigation }) {
  const [settings, setSettings] = useState({
    isPremium: false,
    hasCompletedOnboarding: true,
    selectedCategories: [],
    language: 'de',
    notificationsEnabled: true,
    country: 'AT',
  });
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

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

  return (
    <ScrollView style={[styles.container, isDark && styles.containerDark]}>
      {/* Premium-Banner deaktiviert für Testphase */}
      {/* {!settings.isPremium && (
        <TouchableOpacity style={styles.premiumBanner} onPress={handleUpgrade}>
          <Text style={styles.premiumBannerTitle}>🌟 {i18n.t('settings.upgradeToPremium')}</Text>
          <Text style={styles.premiumBannerSubtitle}>{i18n.t('settings.pricePerYear')}</Text>
        </TouchableOpacity>
      )}

      {settings.isPremium && (
        <View style={[styles.premiumActive, isDark && styles.premiumActiveDark]}>
          <Text style={styles.premiumActiveText}>✓ Premium Aktiv</Text>
        </View>
      )} */}

      {/* Status-Bereich ausgeblendet für Testphase */}
      {/* <View style={styles.section}>
        <Text style={[styles.sectionTitle, isDark && styles.textDark]}>
          {i18n.t('settings.account')}
        </Text>
        
        <View style={[styles.settingItem, isDark && styles.settingItemDark]}>
          <Text style={[styles.settingLabel, isDark && styles.textDark]}>Status</Text>
          <Text style={[styles.settingValue, isDark && styles.textDark]}>
            {settings.isPremium ? 'Premium' : 'Kostenlos'}
          </Text>
        </View>
      </View> */}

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

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, isDark && styles.textDark]}>
          Einstellungen
        </Text>
        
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
    fontSize: 18,
    fontWeight: 'bold',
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
    fontSize: 16,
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
    marginHorizontal: 20,
    marginTop: 20,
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
    fontSize: 17,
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
});
