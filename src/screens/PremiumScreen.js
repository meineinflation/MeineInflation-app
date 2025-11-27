import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../contexts/ThemeContext';
import { 
  getOfferings, 
  purchasePackage, 
  restorePurchases, 
  checkPremiumStatus,
  formatPrice 
} from '../services/premiumService';
import { getSettings, saveSettings } from '../services/database';

export default function PremiumScreen({ navigation }) {
  const { isDark } = useTheme();
  const [loading, setLoading] = useState(true);
  const [purchasing, setPurchasing] = useState(false);
  const [offerings, setOfferings] = useState(null);
  const [isPremium, setIsPremium] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [offeringsData, premiumStatus] = await Promise.all([
        getOfferings(),
        checkPremiumStatus()
      ]);
      setOfferings(offeringsData);
      setIsPremium(premiumStatus);
    } catch (error) {
      console.error('Error loading premium data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePurchase = async (pkg) => {
    try {
      setPurchasing(true);
      const success = await purchasePackage(pkg);
      if (success) {
        setIsPremium(true);
        const settings = await getSettings();
        await saveSettings({ ...settings, isPremium: true });
        Alert.alert(
          'Premium aktiviert',
          'Vielen Dank! Du hast jetzt Zugriff auf alle Premium-Funktionen.',
          [{ text: 'OK', onPress: () => navigation.goBack() }]
        );
      }
    } catch (error) {
      Alert.alert('Fehler', 'Der Kauf konnte nicht abgeschlossen werden. Bitte versuche es erneut.');
    } finally {
      setPurchasing(false);
    }
  };

  const handleRestore = async () => {
    try {
      setPurchasing(true);
      const success = await restorePurchases();
      if (success) {
        setIsPremium(true);
        const settings = await getSettings();
        await saveSettings({ ...settings, isPremium: true });
        Alert.alert(
          'Wiederhergestellt',
          'Dein Premium-Abo wurde erfolgreich wiederhergestellt!',
          [{ text: 'OK', onPress: () => navigation.goBack() }]
        );
      } else {
        Alert.alert('Kein Abo gefunden', 'Es wurde kein aktives Premium-Abo gefunden.');
      }
    } catch (error) {
      Alert.alert('Fehler', 'Die Wiederherstellung ist fehlgeschlagen. Bitte versuche es erneut.');
    } finally {
      setPurchasing(false);
    }
  };

  if (loading) {
    return (
      <View style={[styles.loadingContainer, isDark && styles.containerDark]}>
        <ActivityIndicator size="large" color="#FF6B6B" />
      </View>
    );
  }

  if (isPremium) {
    return (
      <View style={[styles.container, isDark && styles.containerDark]}>
        <View style={styles.successContainer}>
          <Ionicons name="checkmark-circle" size={80} color="#4CAF50" />
          <Text style={[styles.successTitle, isDark && styles.textDark]}>
            Premium aktiv
          </Text>
          <Text style={[styles.successSubtitle, isDark && styles.textDarkMuted]}>
            Du hast Zugriff auf alle Premium-Funktionen
          </Text>
        </View>
      </View>
    );
  }

  const monthlyPackage = offerings?.availablePackages?.find(p => p.packageType === 'MONTHLY');
  const annualPackage = offerings?.availablePackages?.find(p => p.packageType === 'ANNUAL');

  return (
    <ScrollView style={[styles.container, isDark && styles.containerDark]}>
      <View style={styles.header}>
        <Ionicons name="star" size={60} color="#FF6B6B" />
        <Text style={[styles.title, isDark && styles.textDark]}>
          MeineInflation Pro
        </Text>
        <Text style={[styles.subtitle, isDark && styles.textDarkMuted]}>
          Alle Premium-Funktionen freischalten
        </Text>
      </View>

      <View style={styles.featuresSection}>
        <Text style={[styles.sectionTitle, isDark && styles.textDark]}>
          Premium-Funktionen
        </Text>
        
        <View style={[styles.featureItem, isDark && styles.featureItemDark]}>
          <Ionicons name="infinite" size={24} color="#FF6B6B" />
          <Text style={[styles.featureText, isDark && styles.textDark]}>
            Unbegrenzte Artikel erfassen
          </Text>
        </View>
        
        <View style={[styles.featureItem, isDark && styles.featureItemDark]}>
          <Ionicons name="barcode" size={24} color="#FF6B6B" />
          <Text style={[styles.featureText, isDark && styles.textDark]}>
            Barcode-Scanner
          </Text>
        </View>
        
        <View style={[styles.featureItem, isDark && styles.featureItemDark]}>
          <Ionicons name="stats-chart" size={24} color="#FF6B6B" />
          <Text style={[styles.featureText, isDark && styles.textDark]}>
            Erweiterte Statistiken
          </Text>
        </View>
        
        <View style={[styles.featureItem, isDark && styles.featureItemDark]}>
          <Ionicons name="download" size={24} color="#FF6B6B" />
          <Text style={[styles.featureText, isDark && styles.textDark]}>
            CSV Export & Import
          </Text>
        </View>
        
        <View style={[styles.featureItem, isDark && styles.featureItemDark]}>
          <Ionicons name="trending-up" size={24} color="#FF6B6B" />
          <Text style={[styles.featureText, isDark && styles.textDark]}>
            Preistreiber-Analyse
          </Text>
        </View>
        
        <View style={[styles.featureItem, isDark && styles.featureItemDark]}>
          <Ionicons name="calendar" size={24} color="#FF6B6B" />
          <Text style={[styles.featureText, isDark && styles.textDark]}>
            5-Jahres Budget-Projektion
          </Text>
        </View>
      </View>

      {/* Debug Info */}
      <View style={[styles.debugSection, isDark && styles.debugSectionDark]}>
        <Text style={[styles.debugText, isDark && styles.textDarkMuted]}>
          Debug: Offerings = {offerings ? 'geladen' : 'null'}, Packages = {offerings?.availablePackages?.length || 0}
        </Text>
      </View>

      {offerings ? (
        <View style={styles.packagesSection}>
          {annualPackage && (
            <TouchableOpacity
              style={[styles.packageCard, styles.packageCardHighlight, isDark && styles.packageCardDark]}
              onPress={() => handlePurchase(annualPackage)}
              disabled={purchasing}
            >
              <View style={styles.saveBadge}>
                <Text style={styles.saveBadgeText}>Spare 2 Monate</Text>
              </View>
              <Text style={[styles.packageTitle, isDark && styles.textDark]}>
                Jahres-Abo
              </Text>
              <Text style={[styles.packagePrice, isDark && styles.textDark]}>
                {formatPrice(annualPackage.product.price)} / Jahr
              </Text>
              <Text style={[styles.packageSubtext, isDark && styles.textDarkMuted]}>
                = {formatPrice(annualPackage.product.price / 12)} pro Monat
              </Text>
            </TouchableOpacity>
          )}

          {monthlyPackage && (
            <TouchableOpacity
              style={[styles.packageCard, isDark && styles.packageCardDark]}
              onPress={() => handlePurchase(monthlyPackage)}
              disabled={purchasing}
            >
              <Text style={[styles.packageTitle, isDark && styles.textDark]}>
                Monats-Abo
              </Text>
              <Text style={[styles.packagePrice, isDark && styles.textDark]}>
                {formatPrice(monthlyPackage.product.price)} / Monat
              </Text>
            </TouchableOpacity>
          )}
        </View>
      ) : (
        <View style={styles.errorSection}>
          <Text style={[styles.errorText, isDark && styles.textDarkMuted]}>
            Abo-Optionen konnten nicht geladen werden.
          </Text>
          <Text style={[styles.errorSubtext, isDark && styles.textDarkMuted]}>
            Bitte stelle sicher, dass du mit dem Internet verbunden bist.
          </Text>
        </View>
      )}

      {purchasing && (
        <View style={styles.purchasingOverlay}>
          <ActivityIndicator size="large" color="#FF6B6B" />
        </View>
      )}

      <TouchableOpacity
        style={styles.restoreButton}
        onPress={handleRestore}
        disabled={purchasing}
      >
        <Text style={[styles.restoreText, isDark && styles.textDarkMuted]}>
          Bereits gekauft? Wiederherstellen
        </Text>
      </TouchableOpacity>

      <Text style={[styles.legalText, isDark && styles.textDarkMuted]}>
        Das Abo verlängert sich automatisch, sofern es nicht mindestens 24 Stunden vor Ablauf gekündigt wird. 
        Die Zahlung wird über dein App Store Konto abgewickelt.
      </Text>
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  successContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  successTitle: {
    fontSize: 24,
    fontWeight: '600',
    marginTop: 20,
    color: '#333',
  },
  successSubtitle: {
    fontSize: 16,
    color: '#666',
    marginTop: 10,
    textAlign: 'center',
  },
  header: {
    alignItems: 'center',
    paddingVertical: 40,
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    marginTop: 16,
    color: '#333',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginTop: 8,
  },
  textDark: {
    color: '#e0e0e0',
  },
  textDarkMuted: {
    color: '#888',
  },
  featuresSection: {
    paddingHorizontal: 20,
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
    color: '#333',
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 10,
  },
  featureItemDark: {
    backgroundColor: '#1e1e1e',
  },
  featureText: {
    fontSize: 16,
    marginLeft: 16,
    color: '#333',
  },
  packagesSection: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  packageCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    marginBottom: 16,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#e0e0e0',
  },
  packageCardHighlight: {
    borderColor: '#FF6B6B',
  },
  packageCardDark: {
    backgroundColor: '#1e1e1e',
    borderColor: '#333',
  },
  saveBadge: {
    position: 'absolute',
    top: -12,
    backgroundColor: '#FF6B6B',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
  },
  saveBadgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  packageTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginTop: 8,
    color: '#333',
  },
  packagePrice: {
    fontSize: 28,
    fontWeight: '700',
    marginTop: 8,
    color: '#333',
  },
  packageSubtext: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  errorSection: {
    paddingHorizontal: 20,
    paddingVertical: 30,
    alignItems: 'center',
  },
  errorText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  errorSubtext: {
    fontSize: 14,
    color: '#999',
    marginTop: 8,
    textAlign: 'center',
  },
  purchasingOverlay: {
    padding: 20,
    alignItems: 'center',
  },
  restoreButton: {
    padding: 20,
    alignItems: 'center',
  },
  restoreText: {
    fontSize: 14,
    color: '#666',
    textDecorationLine: 'underline',
  },
  legalText: {
    fontSize: 12,
    color: '#999',
    textAlign: 'center',
    paddingHorizontal: 30,
    paddingBottom: 40,
    lineHeight: 18,
  },
  debugSection: {
    backgroundColor: '#fffbe6',
    padding: 10,
    marginHorizontal: 20,
    marginBottom: 10,
    borderRadius: 8,
  },
  debugSectionDark: {
    backgroundColor: '#333',
  },
  debugText: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
});
