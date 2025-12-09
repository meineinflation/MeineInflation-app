import { useState, useCallback, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, useColorScheme, RefreshControl, Share, Dimensions, Alert, Modal, Switch } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { captureRef } from 'react-native-view-shot';
import * as Sharing from 'expo-sharing';
import { getProducts, getSettings, saveSettings } from '../services/database';
import { getInflationData, getInflationColor } from '../services/inflation';
import { onProductsRefresh } from '../services/eventBus';
import { CATEGORIES } from '../types';
import { getFilteredAndSortedCategories } from '../utils/categoryUtils';
import { isFreePremiumPeriod } from '../services/premiumService';
import { useAdaptiveLayout } from '../hooks/useAdaptiveLayout';
import i18n from '../utils/i18n';
import ShareCard from '../components/ShareCard';
import AdaptiveContainer from '../components/AdaptiveContainer';
import CalibrationCard from '../components/CalibrationCard';

export default function DashboardScreen({ navigation }) {
  const [products, setProducts] = useState([]);
  const [inflationData, setInflationData] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [country, setCountry] = useState('AT');
  const [bitcoinMode, setBitcoinMode] = useState(false);
  const [categoryData, setCategoryData] = useState([]);
  const [settings, setSettings] = useState(null);
  const [showLaunchPromo, setShowLaunchPromo] = useState(false);
  const [promoIsPremium, setPromoIsPremium] = useState(true);
  const [showMethodInfo, setShowMethodInfo] = useState(false);
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const shareCardRef = useRef();
  const { getIconSize, getFontSize, getCategoryCardWidth, sizeClass } = useAdaptiveLayout();

  // Helper to format rate with explicit sign
  const formatRate = (rate) => {
    const formatted = rate.toFixed(1);
    // Ensure negative values always show minus sign
    if (rate < 0 && !formatted.includes('-')) {
      return `-${formatted}`;
    }
    return formatted;
  };

  const loadData = async () => {
    try {
      const userSettings = await getSettings();
      setSettings(userSettings);
      setCountry(userSettings.country);
      setBitcoinMode(userSettings.bitcoinStandard || false);
      setPromoIsPremium(userSettings.isPremium || false);
      
      // Show launch promo only if not seen yet AND still in free premium period
      if (!userSettings.hasSeenLaunchPromo && isFreePremiumPeriod()) {
        setShowLaunchPromo(true);
      }
      
      const prods = await getProducts();
      setProducts(prods);
      
      // Always fetch inflation data (even without products, to show official rate)
      const data = await getInflationData(prods, userSettings.country, userSettings.bitcoinStandard || false);
      setInflationData(data);
      
      if (prods.length > 0) {
        // Filter and sort categories based on user selection and order
        const visibleCategories = getFilteredAndSortedCategories(
          userSettings?.selectedCategories,
          userSettings?.categoryOrder
        );
        
        // Calculate category breakdown
        const catData = visibleCategories.map(cat => {
          const categoryProducts = prods.filter(p => p.category === cat.id);
          const totalWeight = categoryProducts.reduce((sum, p) => sum + (parseFloat(p.weight) || 0), 0);
          return {
            category: cat,
            weight: totalWeight,
            count: categoryProducts.length
          };
        }).filter(item => item.weight > 0); // Only show categories with weight > 0
        
        setCategoryData(catData);
      } else {
        setCategoryData([]);
      }
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    }
  };
  
  const handleCloseLaunchPromo = async () => {
    try {
      // Save premium setting and mark promo as seen
      const updatedSettings = { 
        ...settings,
        isPremium: promoIsPremium,
        hasSeenLaunchPromo: true 
      };
      await saveSettings(updatedSettings);
      setSettings(updatedSettings);
      setShowLaunchPromo(false);
    } catch (error) {
      console.error('Error saving launch promo settings:', error);
      setShowLaunchPromo(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  // Listen for product refresh events (e.g., after CSV import)
  useEffect(() => {
    const unsubscribe = onProductsRefresh(() => {
      loadData();
    });
    return unsubscribe;
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const handleShare = async () => {
    if (!inflationData) return;
    
    try {
      // Capture the share card as an image
      const uri = await captureRef(shareCardRef, {
        format: 'png',
        quality: 1,
      });
      
      // Share the image
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri, {
          mimeType: 'image/png',
          dialogTitle: 'Meine Inflation teilen',
        });
      } else {
        Alert.alert('Fehler', 'Teilen ist auf diesem Gerät nicht verfügbar');
      }
    } catch (error) {
      console.error('Error sharing:', error);
      Alert.alert('Fehler', 'Bild konnte nicht geteilt werden');
    }
  };


  return (
    <>
    <ScrollView 
      style={[styles.container, isDark && styles.containerDark]}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <AdaptiveContainer>
      <View style={styles.scoreContainer}>
        <TouchableOpacity 
          style={styles.scoreLabelRow}
          onPress={() => setShowMethodInfo(true)}
          activeOpacity={0.7}
        >
          <Text style={[styles.scoreLabel, isDark && styles.textDark]}>
            MeineInflation
          </Text>
          <Ionicons name="help-circle-outline" size={20} color={isDark ? '#888' : '#999'} style={{ marginLeft: 6 }} />
          {bitcoinMode && (
            <Text style={[styles.scoreLabel, { color: '#F7931A', marginLeft: 8 }]}>
              ₿
            </Text>
          )}
        </TouchableOpacity>
        <Text 
          style={[
            styles.scoreValue, 
            { color: inflationData && products.length > 0 
              ? getInflationColor(inflationData.personalRate)
              : '#999' 
            }
          ]}
        >
          {inflationData && products.length > 0 
            ? `${formatRate(inflationData.personalRate)}%`
            : '—'}
        </Text>
        {products.length > 0 && (
          <Text style={[styles.trackingSince, isDark && styles.textDarkMuted]}>
            Preisänderung seit {new Date(Math.min(...products.map(p => new Date(p.createdAt).getTime()))).toLocaleDateString('de-DE', { month: 'short', year: 'numeric' })}
          </Text>
        )}
        <View style={styles.officialRateContainer}>
          <Text style={[styles.officialRate, isDark && styles.textDark]}>
            {bitcoinMode ? 'Euro-Inflation' : `Offizielle VPI-Rate ${country}`}: {inflationData ? `${formatRate(inflationData.officialRate)}%` : '—'}
          </Text>
          {inflationData && inflationData.dataDate && (
            <Text style={[styles.dataDate, isDark && styles.textDarkMuted]}>
              (Jahresvergleich, Stand {new Date(inflationData.dataDate).toLocaleDateString('de-DE', { month: '2-digit', year: 'numeric' })})
            </Text>
          )}
        </View>
        
        <TouchableOpacity 
          style={styles.shareButton}
          onPress={handleShare}
          disabled={!inflationData}
        >
          <Text style={styles.shareButtonText}>{i18n.t('common.share')}</Text>
        </TouchableOpacity>
      </View>

      {/* Warenkorb-Kalibrierung */}
      <CalibrationCard 
        products={products}
        onNavigateToCategory={(categoryId) => {
          const category = CATEGORIES.find(c => c.id === categoryId);
          if (category) {
            navigation.navigate('CategoryDetail', { category });
          }
        }}
        onNavigateToHelp={() => navigation.navigate('Settings', { 
          screen: 'Help',
          params: { scrollToArticle: 'calibration-guide' }
        })}
      />

      {/* Quick Add - Kategorien */}
      <View style={styles.quickAddSection}>
        <Text style={[styles.sectionTitle, isDark && styles.textDark]}>
          Neue Ausgabe hinzufügen
        </Text>
        <View style={styles.categoriesGrid}>
          {getFilteredAndSortedCategories(
            settings?.selectedCategories,
            settings?.categoryOrder
          ).map((category) => (
            <TouchableOpacity
              key={category.id}
              style={[
                styles.categoryQuickCard, 
                { borderColor: category.color, width: getCategoryCardWidth() }
              ]}
              onPress={() => navigation.navigate('CategoryDetail', { category })}
            >
              <Ionicons name={category.iconName} size={getIconSize(28)} color={category.color} />
              <Text style={[
                styles.categoryQuickLabel, 
                isDark && styles.textDark,
                { fontSize: getFontSize(11) }
              ]} numberOfLines={2}>
                {category.name}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Zuletzt hinzugefügt */}
      {products.length > 0 && (
        <View style={styles.recentSection}>
          <Text style={[styles.sectionTitle, isDark && styles.textDark]}>
            Zuletzt hinzugefügt
          </Text>
          {products.slice(0, 5).map((product) => {
            const category = CATEGORIES.find(cat => cat.id === product.category);
            return (
              <TouchableOpacity
                key={product.id}
                style={[styles.recentItem, isDark && styles.recentItemDark]}
                onPress={() => navigation.navigate('CategoryDetail', { 
                  category, 
                  editProductId: product.id 
                })}
              >
                <View style={[styles.recentIcon, { backgroundColor: category?.color + '20' }]}>
                  <Ionicons name={category?.iconName || 'cube'} size={20} color={category?.color || '#666'} />
                </View>
                <View style={styles.recentInfo}>
                  <Text style={[styles.recentName, isDark && styles.textDark]}>{product.name}</Text>
                  <Text style={[styles.recentDetails, isDark && styles.textDarkMuted]}>
                    {category?.name || product.category} • {product.weight}%
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={isDark ? '#666' : '#999'} />
              </TouchableOpacity>
            );
          })}
        </View>
      )}
      </AdaptiveContainer>
    </ScrollView>
    
    {/* Hidden ShareCard for capturing and sharing */}
    {inflationData && (
      <View style={{ position: 'absolute', left: -10000, top: 0 }}>
        <View ref={shareCardRef} collapsable={false}>
          <ShareCard
            personalRate={inflationData.personalRate}
            officialRate={inflationData.officialRate}
            country={country}
            chartData={null}
          />
        </View>
      </View>
    )}
    
    {/* Launch Promo Modal */}
    <Modal
      visible={showLaunchPromo}
      animationType="fade"
      transparent={true}
      onRequestClose={handleCloseLaunchPromo}
    >
      <View style={styles.promoOverlay}>
        <View style={[styles.promoContainer, isDark && styles.promoContainerDark]}>
          <View style={styles.promoIconContainer}>
            <Ionicons name="gift" size={48} color="#FF6B6B" />
          </View>
          
          <Text style={[styles.promoTitle, isDark && styles.textDark]}>
            Willkommen bei MeineInflation!
          </Text>
          
          <Text style={[styles.promoSubtitle, isDark && styles.promoSubtitleDark]}>
            Launch-Aktion bis 31.12.2025
          </Text>
          
          <Text style={[styles.promoText, isDark && styles.promoTextDark]}>
            Alle Premium-Features sind bis Ende Dezember kostenlos freigeschaltet. 
            Teste unbegrenzte Artikel, erweiterte Statistiken, CSV-Export und mehr!
          </Text>
          
          <View style={[styles.promoToggleRow, isDark && styles.promoToggleRowDark]}>
            <View style={styles.promoToggleInfo}>
              <Text style={[styles.promoToggleLabel, isDark && styles.textDark]}>
                {promoIsPremium ? 'Premium aktiviert' : 'Premium deaktiviert'}
              </Text>
              <Text style={[styles.promoToggleHint, isDark && styles.promoTextDark]}>
                {promoIsPremium ? 'Alle Features freigeschaltet' : 'Tippe zum Aktivieren'}
              </Text>
            </View>
            <Switch
              value={promoIsPremium}
              onValueChange={setPromoIsPremium}
              trackColor={{ false: '#767577', true: '#FF6B6B' }}
              thumbColor={promoIsPremium ? '#fff' : '#f4f3f4'}
            />
          </View>
          
          <TouchableOpacity
            style={styles.promoButton}
            onPress={handleCloseLaunchPromo}
          >
            <Text style={styles.promoButtonText}>Los geht's!</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
    
    {/* Method Info Modal */}
    <Modal
      visible={showMethodInfo}
      animationType="fade"
      transparent={true}
      onRequestClose={() => setShowMethodInfo(false)}
    >
      <TouchableOpacity 
        style={styles.promoOverlay} 
        activeOpacity={1} 
        onPress={() => setShowMethodInfo(false)}
      >
        <View style={[styles.methodInfoContainer, isDark && styles.promoContainerDark]}>
          <View style={styles.methodInfoHeader}>
            <Ionicons name="information-circle" size={32} color="#FF6B6B" />
            <Text style={[styles.methodInfoTitle, isDark && styles.textDark]}>
              Zur Berechnung
            </Text>
          </View>
          
          <Text style={[styles.methodInfoText, isDark && styles.promoTextDark]}>
            <Text style={{ fontWeight: '600' }}>Deine Preisänderung</Text> zeigt, wie sich die Preise deiner erfassten Ausgaben seit dem ersten Eintrag verändert haben.
          </Text>
          
          <Text style={[styles.methodInfoText, isDark && styles.promoTextDark]}>
            <Text style={{ fontWeight: '600' }}>Die offizielle VPI-Rate</Text> (Verbraucherpreisindex) ist der Jahresvergleich zum Vorjahresmonat.
          </Text>
          
          <View style={[styles.methodInfoNote, isDark && { backgroundColor: '#333' }]}>
            <Ionicons name="bulb-outline" size={18} color="#FF9800" />
            <Text style={[styles.methodInfoNoteText, isDark && styles.promoTextDark]}>
              Die Werte werden vergleichbar, sobald du mindestens 12 Monate Daten gesammelt hast.
            </Text>
          </View>
          
          <TouchableOpacity
            style={styles.promoButton}
            onPress={() => setShowMethodInfo(false)}
          >
            <Text style={styles.promoButtonText}>Verstanden</Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </Modal>
    </>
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
  scoreContainer: {
    paddingTop: 60,
    paddingBottom: 30,
    paddingHorizontal: 30,
    alignItems: 'center',
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginTop: 16,
    marginBottom: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  scoreLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scoreLabel: {
    fontSize: 26,
    fontWeight: '600',
    color: '#333',
    marginBottom: 10,
  },
  scoreValue: {
    fontSize: 64,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  trackingSince: {
    fontSize: 14,
    color: '#999',
    marginBottom: 16,
  },
  officialRateContainer: {
    alignItems: 'center',
    marginTop: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  officialRate: {
    fontSize: 14,
    color: '#888',
  },
  dataDate: {
    fontSize: 12,
    color: '#aaa',
    marginTop: 2,
  },
  textDarkMuted: {
    color: '#888',
  },
  textDark: {
    color: '#e0e0e0',
  },
  comparisonContainer: {
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 10,
    padding: 20,
  },
  comparisonContainerDark: {
    backgroundColor: '#1e1e1e',
  },
  comparisonTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333',
    textAlign: 'center',
  },
  comparisonRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    marginBottom: 15,
  },
  comparisonItem: {
    flex: 1,
    alignItems: 'center',
  },
  comparisonDivider: {
    width: 1,
    height: 60,
    backgroundColor: '#e0e0e0',
    marginHorizontal: 15,
  },
  comparisonLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
    textAlign: 'center',
  },
  comparisonValue: {
    fontSize: 32,
    fontWeight: 'bold',
  },
  differenceText: {
    fontSize: 13,
    color: '#666',
    textAlign: 'center',
    marginTop: 10,
    fontStyle: 'italic',
  },
  shareButton: {
    backgroundColor: '#FF6B6B',
    marginTop: 20,
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  shareButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  statsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginBottom: 20,
    padding: 15,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statsButtonDark: {
    backgroundColor: '#1e1e1e',
  },
  statsButtonText: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginLeft: 10,
  },
  breakdown: {
    padding: 20,
  },
  breakdownTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 15,
    color: '#666',
    textAlign: 'center',
  },
  noProducts: {
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
    marginTop: 20,
  },
  pieContainer: {
    alignItems: 'center',
    marginVertical: 10,
  },
  legendContainer: {
    marginTop: 20,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#fff',
    borderRadius: 8,
    marginBottom: 8,
  },
  legendItemDark: {
    backgroundColor: '#1e1e1e',
  },
  legendIconWrapper: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  legendText: {
    flex: 1,
    fontSize: 15,
    color: '#333',
    fontWeight: '500',
  },
  legendWeight: {
    fontSize: 14,
    color: '#666',
    fontWeight: 'bold',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 30,
  },
  emptyIllustration: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 25,
    height: 80,
  },
  emptyIcon2: {
    position: 'absolute',
    left: 70,
    top: 15,
  },
  emptyIcon3: {
    position: 'absolute',
    right: 70,
    top: 5,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 30,
    lineHeight: 20,
    paddingHorizontal: 20,
  },
  quickAddGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 15,
    paddingHorizontal: 10,
  },
  quickAddCard: {
    width: 100,
    height: 100,
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 10,
  },
  quickAddLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: '#333',
    marginTop: 8,
    textAlign: 'center',
  },
  quickAddSection: {
    padding: 20,
    paddingTop: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 15,
  },
  categoriesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  categoryQuickCard: {
    aspectRatio: 1,
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 8,
  },
  categoryQuickLabel: {
    fontSize: 11,
    fontWeight: '500',
    color: '#333',
    marginTop: 6,
    textAlign: 'center',
  },
  recentSection: {
    padding: 20,
    paddingTop: 0,
  },
  recentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
  },
  recentItemDark: {
    backgroundColor: '#1e1e1e',
  },
  recentIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  recentInfo: {
    flex: 1,
  },
  recentName: {
    fontSize: 15,
    fontWeight: '500',
    color: '#333',
    marginBottom: 2,
  },
  recentDetails: {
    fontSize: 13,
    color: '#666',
  },
  textDark: {
    color: '#e0e0e0',
  },
  textDarkMuted: {
    color: '#999',
  },
  promoOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  promoContainer: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 30,
    width: '100%',
    maxWidth: 360,
    alignItems: 'center',
  },
  promoContainerDark: {
    backgroundColor: '#1e1e1e',
  },
  promoIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#FFF0F0',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  promoTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 8,
  },
  promoSubtitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FF6B6B',
    textAlign: 'center',
    marginBottom: 16,
  },
  promoSubtitleDark: {
    color: '#FF6B6B',
  },
  promoText: {
    fontSize: 15,
    color: '#666',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 24,
  },
  promoTextDark: {
    color: '#999',
  },
  promoToggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    backgroundColor: '#f5f5f5',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
  },
  promoToggleRowDark: {
    backgroundColor: '#2a2a2a',
  },
  promoToggleInfo: {
    flex: 1,
  },
  promoToggleLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  promoToggleHint: {
    fontSize: 13,
    color: '#888',
    marginTop: 2,
  },
  promoButton: {
    backgroundColor: '#FF6B6B',
    paddingVertical: 16,
    paddingHorizontal: 40,
    borderRadius: 12,
    width: '100%',
  },
  promoButtonText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  methodInfoContainer: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 24,
    width: '100%',
    maxWidth: 340,
  },
  methodInfoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  methodInfoTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginLeft: 10,
  },
  methodInfoText: {
    fontSize: 15,
    color: '#555',
    lineHeight: 22,
    marginBottom: 12,
  },
  methodInfoNote: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#FFF8E1',
    borderRadius: 10,
    padding: 12,
    marginTop: 8,
    marginBottom: 20,
  },
  methodInfoNoteText: {
    flex: 1,
    fontSize: 13,
    color: '#666',
    marginLeft: 8,
    lineHeight: 18,
  },
});
