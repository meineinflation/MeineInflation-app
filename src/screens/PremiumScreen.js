import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, ActivityIndicator, Linking } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../contexts/ThemeContext';
import { 
  getOfferings, 
  purchasePackage, 
  restorePurchases, 
  checkPremiumStatus,
  formatPrice,
  isFreePremiumPeriod,
  checkRevenueCatPremiumOnly
} from '../services/premiumService';
import { getSettings, saveSettings } from '../services/database';

export default function PremiumScreen({ navigation }) {
  const { isDark } = useTheme();
  const [loading, setLoading] = useState(true);
  const [purchasing, setPurchasing] = useState(false);
  const [offerings, setOfferings] = useState(null);
  const [isPremium, setIsPremium] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState('annual');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [offeringsData, premiumStatus] = await Promise.all([
        getOfferings(),
        checkRevenueCatPremiumOnly()
      ]);
      setOfferings(offeringsData);
      setIsPremium(premiumStatus);
    } catch (error) {
      console.error('Error loading premium data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePurchase = async () => {
    const pkg = selectedPlan === 'annual' ? annualPackage : monthlyPackage;
    if (!pkg) {
      console.log('[PremiumScreen] No package selected');
      Alert.alert('Fehler', 'Kein Abo-Paket ausgewählt.');
      return;
    }

    try {
      console.log('[PremiumScreen] Starting purchase for:', selectedPlan);
      console.log('[PremiumScreen] Package:', pkg.identifier, pkg.product.identifier);
      setPurchasing(true);
      const success = await purchasePackage(pkg);
      console.log('[PremiumScreen] Purchase result:', success);
      
      if (success) {
        setIsPremium(true);
        const settings = await getSettings();
        await saveSettings({ ...settings, isPremium: true });
        Alert.alert(
          'Premium aktiviert',
          'Vielen Dank! Du hast jetzt Zugriff auf alle Premium-Funktionen.',
          [{ text: 'OK', onPress: () => navigation.goBack() }]
        );
      } else {
        console.log('[PremiumScreen] Purchase returned false - user may have cancelled');
        // Don't show error for user cancellation
      }
    } catch (error) {
      console.error('[PremiumScreen] Purchase error:', error);
      console.error('[PremiumScreen] Error details:', JSON.stringify(error, null, 2));
      
      // Check if it's an "already purchased" error that should be treated as success
      if (error.code === 'PRODUCT_ALREADY_PURCHASED' || 
          error.code === '6' ||
          (error.message && error.message.includes('already'))) {
        setIsPremium(true);
        const settings = await getSettings();
        await saveSettings({ ...settings, isPremium: true });
        Alert.alert(
          'Premium bereits aktiv',
          'Du hast dieses Abo bereits. Dein Premium-Status wurde aktiviert.',
          [{ text: 'OK', onPress: () => navigation.goBack() }]
        );
      } else if (!error.userCancelled) {
        Alert.alert('Fehler', 'Der Kauf konnte nicht abgeschlossen werden. Bitte versuche es erneut.');
      }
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
          <View style={styles.successIconContainer}>
            <Ionicons name="checkmark-circle" size={80} color="#4CAF50" />
          </View>
          <Text style={[styles.successTitle, isDark && styles.textDark]}>
            Premium aktiv
          </Text>
          <Text style={[styles.successSubtitle, isDark && styles.textDarkMuted]}>
            Du hast Zugriff auf alle Premium-Funktionen
          </Text>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.backButtonText}>Zurück</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const monthlyPackage = offerings?.availablePackages?.find(p => p.packageType === 'MONTHLY');
  const annualPackage = offerings?.availablePackages?.find(p => p.packageType === 'ANNUAL');

  const features = [
    {
      icon: 'infinite-outline',
      title: 'Unbegrenzte Artikel',
      description: 'Erfasse so viele Ausgaben wie du möchtest ohne Einschränkungen.'
    },
    {
      icon: 'barcode-outline',
      title: 'Barcode-Scanner',
      description: 'Scanne Produkte und füge sie schnell zu deinen Ausgaben hinzu.'
    },
    {
      icon: 'stats-chart-outline',
      title: 'Erweiterte Statistiken',
      description: 'Detaillierte Preisanalysen mit Einfluss-Berechnung und 5-Jahres-Prognose.'
    },
    {
      icon: 'cloud-download-outline',
      title: 'CSV Export & Import',
      description: 'Sichere deine Daten und importiere sie auf anderen Geräten.'
    },
  ];

  return (
    <View style={[styles.container, isDark && styles.containerDark]}>
      <TouchableOpacity 
        style={styles.closeButton}
        onPress={() => navigation.goBack()}
      >
        <Ionicons name="close" size={28} color={isDark ? '#fff' : '#333'} />
      </TouchableOpacity>

      <TouchableOpacity 
        style={styles.restoreButton}
        onPress={handleRestore}
        disabled={purchasing}
      >
        <Text style={[styles.restoreText, isDark && styles.textDarkMuted]}>
          Wiederherstellen
        </Text>
      </TouchableOpacity>

      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={[styles.title, isDark && styles.textDark]}>Schalte</Text>
          <Text style={[styles.titleHighlight]}>alle Features</Text>
          <Text style={[styles.title, isDark && styles.textDark]}>frei</Text>
        </View>

        <View style={styles.featuresSection}>
          {features.map((feature, index) => (
            <View key={index} style={styles.featureItem}>
              <View style={[styles.featureIconContainer, { backgroundColor: '#FF6B6B20' }]}>
                <Ionicons name={feature.icon} size={24} color="#FF6B6B" />
              </View>
              <View style={styles.featureTextContainer}>
                <Text style={[styles.featureTitle, isDark && styles.textDark]}>
                  {feature.title}
                </Text>
                <Text style={[styles.featureDescription, isDark && styles.textDarkMuted]}>
                  {feature.description}
                </Text>
              </View>
            </View>
          ))}
        </View>

        {offerings ? (
          <View style={styles.plansSection}>
            {monthlyPackage && (
              <TouchableOpacity
                style={[
                  styles.planCard,
                  isDark && styles.planCardDark,
                  selectedPlan === 'monthly' && styles.planCardSelected,
                ]}
                onPress={() => setSelectedPlan('monthly')}
              >
                <View style={styles.planRadio}>
                  <View style={[
                    styles.planRadioInner,
                    selectedPlan === 'monthly' && styles.planRadioSelected
                  ]} />
                </View>
                <View style={styles.planInfo}>
                  <Text style={[styles.planName, isDark && styles.textDark]}>Monatlich</Text>
                  <Text style={[styles.planSubtext, isDark && styles.textDarkMuted]}>
                    Monatlich kündbar
                  </Text>
                </View>
                <Text style={[styles.planPrice, isDark && styles.textDark]}>
                  {formatPrice(monthlyPackage.product.price)}
                </Text>
              </TouchableOpacity>
            )}

            {annualPackage && (
              <TouchableOpacity
                style={[
                  styles.planCard,
                  isDark && styles.planCardDark,
                  selectedPlan === 'annual' && styles.planCardSelected,
                ]}
                onPress={() => setSelectedPlan('annual')}
              >
                <View style={styles.bestPriceBadge}>
                  <Ionicons name="checkmark" size={12} color="#fff" />
                  <Text style={styles.bestPriceBadgeText}>Bester Preis</Text>
                </View>
                <View style={styles.planRadio}>
                  <View style={[
                    styles.planRadioInner,
                    selectedPlan === 'annual' && styles.planRadioSelected
                  ]} />
                </View>
                <View style={styles.planInfo}>
                  <Text style={[styles.planName, isDark && styles.textDark]}>Jährlich</Text>
                  <Text style={[styles.planSubtext, isDark && styles.textDarkMuted]}>
                    {formatPrice(annualPackage.product.price)} / Jahr
                  </Text>
                </View>
                <View style={styles.planPriceContainer}>
                  <Text style={[styles.planPrice, isDark && styles.textDark]}>
                    {formatPrice(annualPackage.product.price / 12)}
                  </Text>
                  <Text style={[styles.planPriceSubtext, isDark && styles.textDarkMuted]}>
                    pro Monat
                  </Text>
                </View>
              </TouchableOpacity>
            )}
          </View>
        ) : (
          <View style={styles.errorSection}>
            <View style={[styles.errorCard, isDark && styles.errorCardDark]}>
              <Ionicons name="cloud-offline-outline" size={40} color="#999" />
              <Text style={[styles.errorText, isDark && styles.textDarkMuted]}>
                Abo-Optionen konnten nicht geladen werden.
              </Text>
              <Text style={[styles.errorSubtext, isDark && styles.textDarkMuted]}>
                Bitte prüfe deine Internetverbindung und versuche es erneut.
              </Text>
              <TouchableOpacity style={styles.retryButton} onPress={loadData}>
                <Text style={styles.retryButtonText}>Erneut versuchen</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        <TouchableOpacity
          style={[styles.continueButton, !offerings && styles.continueButtonDisabled]}
          onPress={handlePurchase}
          disabled={purchasing || !offerings}
        >
          {purchasing ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.continueButtonText}>Fortfahren</Text>
          )}
        </TouchableOpacity>

        <View style={styles.legalSection}>
          <Text style={[styles.legalText, isDark && styles.textDarkMuted]}>
            Das Abo verlängert sich automatisch, sofern es nicht mindestens 24 Stunden vor Ablauf gekündigt wird. 
            Die Zahlung wird über dein App Store Konto abgewickelt.
          </Text>
          <View style={styles.legalLinks}>
            <TouchableOpacity onPress={() => Linking.openURL('https://meineinflation.at/nutzungsbedingungen/')}>
              <Text style={styles.legalLink}>Nutzungsbedingungen</Text>
            </TouchableOpacity>
            <Text style={[styles.legalDivider, isDark && styles.textDarkMuted]}>|</Text>
            <TouchableOpacity onPress={() => Linking.openURL('https://meineinflation.at/datenschutz/')}>
              <Text style={styles.legalLink}>Datenschutz</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#faf8f5',
  },
  containerDark: {
    backgroundColor: '#121212',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#faf8f5',
  },
  closeButton: {
    position: 'absolute',
    top: 50,
    left: 20,
    zIndex: 10,
    padding: 8,
  },
  restoreButton: {
    position: 'absolute',
    top: 58,
    right: 20,
    zIndex: 10,
  },
  restoreText: {
    fontSize: 14,
    color: '#666',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 100,
    paddingBottom: 40,
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  title: {
    fontSize: 32,
    fontWeight: '600',
    color: '#333',
    lineHeight: 40,
  },
  titleHighlight: {
    fontSize: 32,
    fontWeight: '600',
    fontStyle: 'italic',
    color: '#FF6B6B',
    lineHeight: 40,
  },
  successContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  successIconContainer: {
    marginBottom: 20,
  },
  successTitle: {
    fontSize: 28,
    fontWeight: '600',
    color: '#333',
  },
  successSubtitle: {
    fontSize: 16,
    color: '#666',
    marginTop: 10,
    textAlign: 'center',
  },
  backButton: {
    marginTop: 30,
    backgroundColor: '#FF6B6B',
    paddingHorizontal: 40,
    paddingVertical: 14,
    borderRadius: 30,
  },
  backButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  textDark: {
    color: '#e0e0e0',
  },
  textDarkMuted: {
    color: '#888',
  },
  featuresSection: {
    paddingHorizontal: 24,
    marginBottom: 30,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  featureIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  featureTextContainer: {
    flex: 1,
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  featureDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  plansSection: {
    paddingHorizontal: 24,
    marginBottom: 24,
  },
  planCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: '#e8e8e8',
  },
  planCardDark: {
    backgroundColor: '#1e1e1e',
    borderColor: '#333',
  },
  planCardSelected: {
    borderColor: '#FF6B6B',
    backgroundColor: '#fff5f5',
  },
  bestPriceBadge: {
    position: 'absolute',
    top: -10,
    left: 20,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FF6B6B',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  bestPriceBadgeText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '600',
    marginLeft: 4,
  },
  planRadio: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#ccc',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  planRadioInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: 'transparent',
  },
  planRadioSelected: {
    backgroundColor: '#FF6B6B',
  },
  planInfo: {
    flex: 1,
  },
  planName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  planSubtext: {
    fontSize: 13,
    color: '#888',
    marginTop: 2,
  },
  planPrice: {
    fontSize: 20,
    fontWeight: '700',
    color: '#333',
  },
  planPriceContainer: {
    alignItems: 'flex-end',
  },
  planPriceSubtext: {
    fontSize: 12,
    color: '#888',
  },
  errorSection: {
    paddingHorizontal: 24,
    marginBottom: 24,
  },
  errorCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 30,
    alignItems: 'center',
  },
  errorCardDark: {
    backgroundColor: '#1e1e1e',
  },
  errorText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginTop: 16,
  },
  errorSubtext: {
    fontSize: 14,
    color: '#999',
    marginTop: 8,
    textAlign: 'center',
  },
  retryButton: {
    marginTop: 20,
    backgroundColor: '#FF6B6B20',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 20,
  },
  retryButtonText: {
    color: '#FF6B6B',
    fontSize: 14,
    fontWeight: '600',
  },
  continueButton: {
    backgroundColor: '#FF6B6B',
    marginHorizontal: 24,
    paddingVertical: 18,
    borderRadius: 30,
    alignItems: 'center',
    marginBottom: 20,
  },
  continueButtonDisabled: {
    backgroundColor: '#ccc',
  },
  continueButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  legalSection: {
    paddingHorizontal: 30,
    alignItems: 'center',
  },
  legalText: {
    fontSize: 11,
    color: '#999',
    textAlign: 'center',
    lineHeight: 16,
    marginBottom: 12,
  },
  legalLinks: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  legalLink: {
    fontSize: 12,
    color: '#FF6B6B',
  },
  legalDivider: {
    marginHorizontal: 10,
    color: '#999',
  },
});
