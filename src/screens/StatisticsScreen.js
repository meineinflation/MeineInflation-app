import { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, useColorScheme, TouchableOpacity } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { getProducts, getSettings } from '../services/database';
import { CATEGORIES } from '../types';
import {
  getTopPriceDrivers,
  getCategoryBreakdown,
  getInflationProjection,
  compareWithAverage,
} from '../utils/advancedStats';
import { getBitcoinPrice, eurToSats, formatSats } from '../services/bitcoin';

export default function StatisticsScreen({ navigation }) {
  const [products, setProducts] = useState([]);
  const [settings, setSettings] = useState(null);
  const [currentInflation, setCurrentInflation] = useState(0);
  const [bitcoinMode, setBitcoinMode] = useState(false);
  const [btcRate, setBtcRate] = useState(null);
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const loadData = async () => {
    try {
      const [prods, userSettings] = await Promise.all([getProducts(), getSettings()]);
      setProducts(prods);
      setSettings(userSettings);
      
      // Bitcoin mode setup
      const isBitcoinMode = userSettings?.bitcoinStandard || false;
      setBitcoinMode(isBitcoinMode);
      
      if (isBitcoinMode) {
        try {
          const rate = await getBitcoinPrice();
          setBtcRate(rate);
        } catch (err) {
          console.error('Failed to load BTC rate:', err);
          setBtcRate(null);
        }
      }
      
      // Calculate current inflation
      if (prods.length > 0) {
        let totalWeightedInflation = 0;
        let totalWeight = 0;
        
        prods.forEach(product => {
          const priceIncrease = ((product.currentPrice - product.startPrice) / product.startPrice) * 100;
          totalWeightedInflation += product.weight * priceIncrease;
          totalWeight += product.weight;
        });
        
        const inflation = totalWeight > 0 ? totalWeightedInflation / totalWeight : 0;
        setCurrentInflation(inflation);
      }
      
      console.log('📊 StatisticsScreen - Premium Status:', userSettings?.isPremium);
      console.log('📊 StatisticsScreen - Produkte geladen:', prods.length);
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  // Helper functions for Bitcoin mode
  const formatPrice = (eurAmount, includeSign = false) => {
    const sign = includeSign && eurAmount > 0 ? '+' : '';
    
    if (bitcoinMode && btcRate) {
      try {
        const sats = eurToSats(eurAmount, btcRate);
        return sign + formatSats(sats);
      } catch (err) {
        console.error('Error converting to sats:', err);
        return `${sign}€ ${eurAmount.toFixed(2)}`;
      }
    }
    return `${sign}€ ${eurAmount.toFixed(2)}`;
  };

  const getInflationColor = (value) => {
    if (bitcoinMode) {
      return value <= 0 ? '#4CAF50' : '#FF6B6B';
    }
    return value >= 0 ? '#FF6B6B' : '#4CAF50';
  };

  // Filter categories based on user selection
  const visibleCategories = CATEGORIES.filter(cat => {
    const selectedCategories = settings?.selectedCategories || [];
    return selectedCategories.length === 0 || selectedCategories.includes(cat.id);
  });

  // Calculate statistics
  const totalProducts = products.length;
  const totalWeight = products.reduce((sum, p) => sum + (parseFloat(p.weight) || 0), 0);
  
  // Advanced statistics (Premium)
  const topDrivers = settings?.isPremium && products.length > 0 ? getTopPriceDrivers(products, 5) : [];
  const advancedCategoryStats = settings?.isPremium && products.length > 0 ? getCategoryBreakdown(products) : [];
  const totalMonthlyExpenses = products.reduce((sum, p) => sum + p.currentPrice, 0);
  const projections = settings?.isPremium && products.length > 0 ? getInflationProjection(totalMonthlyExpenses, currentInflation, 5) : [];
  const comparison = settings?.isPremium && products.length > 0 && settings?.country ? compareWithAverage(products, settings.country) : [];
  
  const categoryStats = visibleCategories.map(cat => {
    const categoryProducts = products.filter(p => p.category === cat.id);
    const totalWeight = categoryProducts.reduce((sum, p) => sum + (parseFloat(p.weight) || 0), 0);
    return {
      category: cat,
      count: categoryProducts.length,
      weight: totalWeight
    };
  }).filter(item => item.count > 0).sort((a, b) => b.weight - a.weight);

  // Premium Statistics: Price Trends
  const priceChanges = products.map(p => {
    const startPrice = p.startPrice || p.currentPrice;
    const currentPrice = p.currentPrice;
    const change = ((currentPrice - startPrice) / startPrice) * 100;
    return {
      name: p.name,
      category: p.category,
      change: change,
      startPrice,
      currentPrice
    };
  }).filter(p => Math.abs(p.change) > 0).sort((a, b) => Math.abs(b.change) - Math.abs(a.change));

  const averagePriceIncrease = products.length > 0
    ? (products.reduce((sum, p) => {
        const start = p.startPrice || p.currentPrice;
        const change = ((p.currentPrice - start) / start) * 100;
        return sum + change;
      }, 0) / products.length)
    : 0;

  // Top 5 price increases and decreases
  const topIncreases = priceChanges.filter(p => p.change > 0).slice(0, 5);
  const topDecreases = priceChanges.filter(p => p.change < 0).slice(0, 5);

  return (
    <ScrollView style={[styles.container, isDark && styles.containerDark]}>
      <View style={styles.content}>
        {/* Header Card */}
        <View style={[styles.headerCard, isDark && styles.headerCardDark]}>
          <Ionicons name="bar-chart" size={48} color="#FF6B6B" />
          <Text style={[styles.headerTitle, isDark && styles.textDark]}>Statistiken</Text>
          <Text style={[styles.headerSubtitle, isDark && styles.textDarkMuted]}>
            Detaillierte Übersicht deiner Ausgaben
          </Text>
        </View>

        {/* Overview Cards */}
        <View style={styles.overviewRow}>
          <View style={[styles.overviewCard, isDark && styles.overviewCardDark]}>
            <Ionicons name="receipt-outline" size={32} color="#4CAF50" />
            <Text style={[styles.overviewNumber, isDark && styles.textDark]}>{totalProducts}</Text>
            <Text style={[styles.overviewLabel, isDark && styles.textDarkMuted]}>Artikel</Text>
          </View>
          <View style={[styles.overviewCard, isDark && styles.overviewCardDark]}>
            <Ionicons name="pie-chart-outline" size={32} color="#2196F3" />
            <Text style={[styles.overviewNumber, isDark && styles.textDark]}>{totalWeight.toFixed(0)}%</Text>
            <Text style={[styles.overviewLabel, isDark && styles.textDarkMuted]}>Gesamt-Gewichtung</Text>
          </View>
        </View>

        {/* Category Breakdown - Basic version for non-premium */}
        {!settings?.isPremium && (
          <View style={[styles.section, isDark && styles.sectionDark]}>
            <Text style={[styles.sectionTitle, isDark && styles.textDark]}>
              Kategorien-Details
            </Text>
            
            {categoryStats.map((stat) => (
              <View key={stat.category.id} style={[styles.categoryRow, isDark && styles.categoryRowDark]}>
                <View style={styles.categoryLeft}>
                  <View style={[styles.categoryIconSmall, { backgroundColor: stat.category.color + '20' }]}>
                    <Ionicons name={stat.category.iconName} size={20} color={stat.category.color} />
                  </View>
                  <View style={styles.categoryInfo}>
                    <Text style={[styles.categoryName, isDark && styles.textDark]}>
                      {stat.category.name}
                    </Text>
                    <Text style={[styles.categoryCount, isDark && styles.textDarkMuted]}>
                      {stat.count} {stat.count === 1 ? 'Artikel' : 'Artikel'}
                    </Text>
                  </View>
                </View>
                <View style={styles.categoryRight}>
                  <Text style={[styles.categoryWeight, { color: stat.category.color }]}>
                    {stat.weight.toFixed(0)}%
                  </Text>
                  <View style={styles.progressBarContainer}>
                    <View 
                      style={[
                        styles.progressBar, 
                        { width: `${Math.min(100, (stat.weight / totalWeight) * 100)}%`, backgroundColor: stat.category.color }
                      ]} 
                    />
                  </View>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Premium Features Section */}
        {settings?.isPremium ? (
          // Premium is enabled - Show actual statistics
          <>
            {/* Price Trends Overview */}
            <View style={[styles.premiumCard, isDark && styles.premiumCardDark]}>
              <View style={styles.premiumHeader}>
                <Ionicons name="trending-up" size={24} color="#FF6B6B" />
                <Text style={[styles.sectionTitle, isDark && styles.textDark, { marginLeft: 10, marginBottom: 0 }]}>
                  Preisentwicklung
                </Text>
              </View>
              
              {priceChanges.length > 0 ? (
                <>
                  <View style={styles.statsOverview}>
                    <View style={styles.statItem}>
                      <Text style={[styles.statValue, { color: averagePriceIncrease >= 0 ? '#f44336' : '#4CAF50' }]}>
                        {averagePriceIncrease >= 0 ? '+' : ''}{averagePriceIncrease.toFixed(1)}%
                      </Text>
                      <Text style={[styles.statLabel, isDark && styles.textDarkMuted]}>
                        Durchschnittliche Änderung
                      </Text>
                    </View>
                    <View style={styles.statItem}>
                      <Text style={[styles.statValue, { color: '#2196F3' }]}>
                        {priceChanges.length}
                      </Text>
                      <Text style={[styles.statLabel, isDark && styles.textDarkMuted]}>
                        Artikel mit Änderungen
                      </Text>
                    </View>
                  </View>

                  {/* Top Price Increases */}
                  {topIncreases.length > 0 && (
                    <>
                      <Text style={[styles.trendSectionTitle, isDark && styles.textDark]}>
                        📈 Größte Preissteigerungen
                      </Text>
                      {topIncreases.map((item, index) => {
                        const cat = CATEGORIES.find(c => c.id === item.category);
                        return (
                          <View key={`inc-${index}`} style={[styles.trendItem, isDark && styles.trendItemDark]}>
                            <View style={styles.trendLeft}>
                              <Ionicons name={cat?.iconName || 'pricetag'} size={20} color={cat?.color || '#999'} />
                              <Text style={[styles.trendName, isDark && styles.textDark]} numberOfLines={1}>
                                {item.name}
                              </Text>
                            </View>
                            <Text style={[styles.trendChange, { color: '#f44336' }]}>
                              +{item.change.toFixed(1)}%
                            </Text>
                          </View>
                        );
                      })}
                    </>
                  )}

                  {/* Top Price Decreases */}
                  {topDecreases.length > 0 && (
                    <>
                      <Text style={[styles.trendSectionTitle, isDark && styles.textDark, { marginTop: 15 }]}>
                        📉 Größte Preissenkungen
                      </Text>
                      {topDecreases.map((item, index) => {
                        const cat = CATEGORIES.find(c => c.id === item.category);
                        return (
                          <View key={`dec-${index}`} style={[styles.trendItem, isDark && styles.trendItemDark]}>
                            <View style={styles.trendLeft}>
                              <Ionicons name={cat?.iconName || 'pricetag'} size={20} color={cat?.color || '#999'} />
                              <Text style={[styles.trendName, isDark && styles.textDark]} numberOfLines={1}>
                                {item.name}
                              </Text>
                            </View>
                            <Text style={[styles.trendChange, { color: '#4CAF50' }]}>
                              {item.change.toFixed(1)}%
                            </Text>
                          </View>
                        );
                      })}
                    </>
                  )}
                </>
              ) : (
                <Text style={[styles.emptyText, isDark && styles.textDarkMuted]}>
                  Noch keine Preisänderungen erfasst. Aktualisiere deine Ausgaben, um Trends zu sehen!
                </Text>
              )}
            </View>

            {/* Top Price Drivers */}
            {topDrivers.length > 0 && (
              <View style={[styles.section, isDark && styles.sectionDark, { marginTop: 20 }]}>
                <View style={styles.sectionHeader}>
                  <Ionicons name="flame" size={24} color="#FF6B6B" />
                  <Text style={[styles.sectionTitle, isDark && styles.textDark]}>
                    Top Preistreiber
                  </Text>
                </View>
                <Text style={[styles.sectionSubtitle, isDark && styles.textDarkMuted]}>
                  Diese Ausgaben treiben deine Inflation am meisten
                </Text>
                
                {topDrivers.map((driver, index) => (
                  <View key={index} style={styles.driverCard}>
                    <View style={styles.driverHeader}>
                      <Text style={[styles.driverRank, { color: driver.categoryColor }]}>
                        #{index + 1}
                      </Text>
                      <Text style={[styles.driverName, isDark && styles.textDark]}>
                        {driver.productName}
                      </Text>
                    </View>
                    <Text style={[styles.driverCategory, isDark && styles.textDarkMuted]}>
                      {driver.category}
                    </Text>
                    <View style={styles.driverStats}>
                      <View style={styles.driverStatItem}>
                        <Text style={[styles.driverStatLabel, isDark && styles.textDarkMuted]}>
                          Preisanstieg:
                        </Text>
                        <Text style={[styles.driverStatValue, { color: getInflationColor(driver.priceIncrease) }]}>
                          {driver.priceIncrease > 0 ? '+' : ''}{driver.priceIncrease.toFixed(1)}%
                        </Text>
                      </View>
                      <View style={styles.driverStatItem}>
                        <Text style={[styles.driverStatLabel, isDark && styles.textDarkMuted]}>
                          Absolut:
                        </Text>
                        <Text style={[styles.driverStatValue, isDark && styles.textDark]}>
                          {formatPrice(driver.absoluteIncrease, true)}
                        </Text>
                      </View>
                      <View style={styles.driverStatItem}>
                        <Text style={[styles.driverStatLabel, isDark && styles.textDarkMuted]}>
                          Einfluss:
                        </Text>
                        <Text style={[styles.driverStatValue, { color: getInflationColor(driver.impact) }]}>
                          {driver.impact.toFixed(2)}pp
                        </Text>
                      </View>
                    </View>
                  </View>
                ))}
              </View>
            )}

            {/* Advanced Category Breakdown */}
            {advancedCategoryStats.length > 0 && (
              <View style={[styles.section, isDark && styles.sectionDark]}>
                <View style={styles.sectionHeader}>
                  <Ionicons name="pie-chart" size={24} color="#2196F3" />
                  <Text style={[styles.sectionTitle, isDark && styles.textDark]}>
                    Kategorie-Breakdown
                  </Text>
                </View>
                <Text style={[styles.sectionSubtitle, isDark && styles.textDarkMuted]}>
                  {bitcoinMode ? 'Inflation (₿)' : 'Inflation'} pro Kategorie
                </Text>
                
                {advancedCategoryStats.map((stat, index) => (
                  <View key={index} style={styles.advancedCategoryCard}>
                    <View style={styles.advancedCategoryHeader}>
                      <View style={[styles.categoryDot, { backgroundColor: stat.categoryColor }]} />
                      <Text style={[styles.advancedCategoryName, isDark && styles.textDark]}>
                        {stat.categoryName}
                      </Text>
                      <Text style={[styles.categoryInflation, { color: getInflationColor(stat.inflation) }]}>
                        {stat.inflation > 0 ? '+' : ''}{stat.inflation.toFixed(1)}%
                      </Text>
                    </View>
                    <View style={styles.advancedCategoryDetails}>
                      <Text style={[styles.advancedCategoryDetailText, isDark && styles.textDarkMuted]}>
                        {stat.productCount} Ausgabe{stat.productCount !== 1 ? 'n' : ''} • Gewichtung: {stat.totalWeight.toFixed(0)}%
                      </Text>
                    </View>
                  </View>
                ))}
              </View>
            )}

            {/* 5-Year Projection */}
            {projections.length > 0 && (
              <View style={[styles.section, isDark && styles.sectionDark]}>
                <View style={styles.sectionHeader}>
                  <Ionicons name="trending-up" size={24} color="#9C27B0" />
                  <Text style={[styles.sectionTitle, isDark && styles.textDark]}>
                    5-Jahres-Prognose
                  </Text>
                </View>
                <Text style={[styles.sectionSubtitle, isDark && styles.textDarkMuted]}>
                  Wenn die Preise so weitersteigen...
                </Text>
                
                <View style={styles.projectionCard}>
                  <Text style={[styles.projectionLabel, isDark && styles.textDarkMuted]}>
                    Aktuelle monatliche Ausgaben:
                  </Text>
                  <Text style={[styles.projectionValue, isDark && styles.textDark]}>
                    {formatPrice(totalMonthlyExpenses)}
                  </Text>
                </View>
                
                {projections.map((proj, index) => (
                  <View key={index} style={styles.projectionCard}>
                    <View style={styles.projectionHeader}>
                      <Text style={[styles.projectionYear, isDark && styles.textDark]}>
                        Jahr {proj.year}:
                      </Text>
                      <Text style={[styles.projectionAmount, isDark && styles.textDark]}>
                        {formatPrice(proj.monthlyExpenses)}/Monat
                      </Text>
                    </View>
                    <Text style={styles.projectionIncrease}>
                      {formatPrice(proj.yearlyIncrease, true)}/Monat
                    </Text>
                  </View>
                ))}
                
                <View style={styles.warningBox}>
                  <Ionicons name="warning" size={20} color="#FF6B6B" />
                  <Text style={[styles.warningText, isDark && styles.textDark]}>
                    Das entspricht einem zusätzlichen Bedarf von{' '}
                    <Text style={styles.warningHighlight}>
                      {formatPrice(projections[4].yearlyIncrease * 12, true)} pro Jahr
                    </Text>{' '}
                    in 5 Jahren!
                  </Text>
                </View>
              </View>
            )}

            {/* Comparison with Average */}
            {comparison.length > 0 && (
              <View style={[styles.section, isDark && styles.sectionDark]}>
                <View style={styles.sectionHeader}>
                  <Ionicons name="people" size={24} color="#4CAF50" />
                  <Text style={[styles.sectionTitle, isDark && styles.textDark]}>
                    Vergleich mit Durchschnitt ({settings?.country || 'AT'})
                  </Text>
                </View>
                <Text style={[styles.sectionSubtitle, isDark && styles.textDarkMuted]}>
                  Wie unterscheidet sich deine Ausgabenstruktur?
                </Text>
                
                {comparison.map((comp, index) => (
                  <View key={index} style={styles.comparisonCard}>
                    <View style={[styles.comparisonDot, { backgroundColor: comp.color }]} />
                    <View style={styles.comparisonContent}>
                      <Text style={[styles.comparisonCategory, isDark && styles.textDark]}>
                        {comp.category}
                      </Text>
                      <View style={styles.comparisonValues}>
                        <Text style={[styles.comparisonText, isDark && styles.textDarkMuted]}>
                          Du: {comp.userWeight}% • Ø: {comp.avgWeight}%
                        </Text>
                        {comp.difference !== 0 && (
                          <Text style={[
                            styles.comparisonDiff,
                            { color: comp.difference > 0 ? '#F44336' : '#4CAF50' }
                          ]}>
                            {comp.difference > 0 ? '+' : ''}{comp.difference}%
                          </Text>
                        )}
                      </View>
                    </View>
                  </View>
                ))}
              </View>
            )}

            {/* Premium Badge */}
            <View style={styles.premiumActiveHint}>
              <Ionicons name="checkmark-circle" size={20} color="#4CAF50" />
              <Text style={[styles.premiumActiveText, isDark && styles.textDark]}>
                Premium aktiv • CSV Import/Export & Barcode Scanner verfügbar
              </Text>
            </View>
          </>
        ) : (
          // Premium is disabled - Show info card
          <View style={[styles.premiumCard, isDark && styles.premiumCardDark]}>
            <View style={styles.premiumBadge}>
              <Ionicons name="star" size={18} color="#FFF" />
              <Text style={styles.premiumBadgeText}>PREMIUM</Text>
            </View>
            <Text style={[styles.premiumTitle, isDark && styles.textDark]}>
              Erweiterte Statistiken
            </Text>
            <Text style={[styles.premiumText, isDark && styles.textDarkMuted]}>
              Diese Features sind bald verfügbar:{'\n\n'}
              📊 Preisentwicklung über Zeit{'\n'}
              📈 Detaillierte Trends & Analysen{'\n'}
              📥 CSV Import & Export{'\n'}
              📱 Barcode Scanner{'\n'}
              ∞ Unlimitierte Artikel
            </Text>
            <TouchableOpacity 
              style={styles.premiumButton}
              onPress={() => navigation.navigate('Settings')}
            >
              <Ionicons name="settings-outline" size={20} color="#FFF" style={{ marginRight: 8 }} />
              <Text style={styles.premiumButtonText}>Zu den Einstellungen</Text>
            </TouchableOpacity>
          </View>
        )}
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
  content: {
    padding: 15,
  },
  headerCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 30,
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  headerCardDark: {
    backgroundColor: '#1e1e1e',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 15,
    marginBottom: 5,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
  overviewRow: {
    flexDirection: 'row',
    gap: 15,
    marginBottom: 20,
  },
  overviewCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  overviewCardDark: {
    backgroundColor: '#1e1e1e',
  },
  overviewNumber: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 10,
  },
  overviewLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 5,
  },
  section: {
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionDark: {
    backgroundColor: '#1e1e1e',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 20,
  },
  pieContainer: {
    alignItems: 'center',
    marginVertical: 10,
  },
  categoryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  categoryRowDark: {
    borderBottomColor: '#333',
  },
  categoryLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  categoryIconSmall: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  categoryInfo: {
    flex: 1,
  },
  categoryName: {
    fontSize: 15,
    fontWeight: '500',
    color: '#333',
  },
  categoryCount: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  categoryRight: {
    alignItems: 'flex-end',
    minWidth: 80,
  },
  categoryWeight: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  progressBarContainer: {
    width: 80,
    height: 6,
    backgroundColor: '#f0f0f0',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    borderRadius: 3,
  },
  premiumCard: {
    backgroundColor: '#FFF',
    borderRadius: 15,
    padding: 25,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFD700',
    shadowColor: '#FFD700',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  premiumCardDark: {
    backgroundColor: '#1e1e1e',
    borderColor: '#FFA000',
  },
  premiumBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFD700',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 15,
  },
  premiumBadgeText: {
    color: '#000',
    fontWeight: 'bold',
    fontSize: 12,
    marginLeft: 5,
    letterSpacing: 1,
  },
  premiumTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  premiumText: {
    fontSize: 15,
    color: '#666',
    textAlign: 'center',
    lineHeight: 26,
    marginBottom: 20,
  },
  premiumButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FF6B6B',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 25,
    marginTop: 10,
  },
  premiumButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  premiumActiveHint: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 15,
    paddingVertical: 10,
    paddingHorizontal: 15,
    backgroundColor: 'rgba(76, 175, 80, 0.1)',
    borderRadius: 10,
  },
  premiumActiveText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4CAF50',
    marginLeft: 8,
  },
  premiumHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    alignSelf: 'stretch',
  },
  statsOverview: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 20,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  trendSectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginTop: 10,
    marginBottom: 10,
  },
  trendItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
    marginBottom: 8,
  },
  trendItemDark: {
    backgroundColor: '#2a2a2a',
  },
  trendLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 10,
  },
  trendName: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
    marginLeft: 10,
    flex: 1,
  },
  trendChange: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  emptyText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    fontStyle: 'italic',
    paddingVertical: 20,
  },
  projectionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 20,
    marginTop: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    borderWidth: 2,
    borderColor: '#FF6B6B',
  },
  projectionButtonDark: {
    backgroundColor: '#1e1e1e',
    borderColor: '#FF6B6B',
  },
  projectionButtonContent: {
    flex: 1,
    marginLeft: 15,
  },
  projectionButtonTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  projectionButtonSubtitle: {
    fontSize: 13,
    color: '#666',
  },
  textDark: {
    color: '#e0e0e0',
  },
  textDarkMuted: {
    color: '#999',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 15,
  },
  driverCard: {
    backgroundColor: '#f9f9f9',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
  },
  driverHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  driverRank: {
    fontSize: 18,
    fontWeight: 'bold',
    marginRight: 10,
  },
  driverName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    flex: 1,
  },
  driverCategory: {
    fontSize: 14,
    color: '#666',
    marginBottom: 10,
  },
  driverStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  driverStatItem: {
    flex: 1,
  },
  driverStatLabel: {
    fontSize: 12,
    color: '#666',
  },
  driverStatValue: {
    fontSize: 14,
    fontWeight: 'bold',
    marginTop: 2,
  },
  advancedCategoryCard: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  advancedCategoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  categoryDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 10,
  },
  advancedCategoryName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    flex: 1,
  },
  categoryInflation: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  advancedCategoryDetails: {
    marginLeft: 22,
  },
  advancedCategoryDetailText: {
    fontSize: 13,
    color: '#666',
  },
  projectionCard: {
    backgroundColor: '#f9f9f9',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  projectionLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  projectionValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  projectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  projectionYear: {
    fontSize: 15,
    fontWeight: '500',
    color: '#333',
  },
  projectionAmount: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  projectionIncrease: {
    fontSize: 13,
    color: '#F44336',
    marginTop: 4,
  },
  warningBox: {
    flexDirection: 'row',
    backgroundColor: '#FF6B6B20',
    padding: 15,
    borderRadius: 10,
    marginTop: 10,
  },
  warningText: {
    flex: 1,
    fontSize: 14,
    color: '#333',
    marginLeft: 10,
    lineHeight: 20,
  },
  warningHighlight: {
    fontWeight: 'bold',
    color: '#F44336',
  },
  comparisonCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
  },
  comparisonDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 12,
  },
  comparisonContent: {
    flex: 1,
  },
  comparisonCategory: {
    fontSize: 15,
    fontWeight: '500',
    color: '#333',
    marginBottom: 4,
  },
  comparisonValues: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  comparisonText: {
    fontSize: 13,
    color: '#666',
  },
  comparisonDiff: {
    fontSize: 14,
    fontWeight: 'bold',
  },
});
