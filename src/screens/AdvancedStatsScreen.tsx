import { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, useColorScheme, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { getProducts, getSettings } from '../services/database';
import { Product } from '../types';
import PremiumPaywall from '../components/PremiumPaywall';
import {
  getTopPriceDrivers,
  getCategoryBreakdown,
  getInflationProjection,
  compareWithAverage,
  PriceDriver,
  CategoryStats,
} from '../utils/advancedStats';
import { getBitcoinPrice, eurToSats, formatSats } from '../services/bitcoin';

export default function AdvancedStatsScreen() {
  const [isPremium, setIsPremium] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [country, setCountry] = useState<'AT' | 'DE'>('AT');
  const [bitcoinMode, setBitcoinMode] = useState(false);
  const [btcRate, setBtcRate] = useState<number | null>(null);
  const [topDrivers, setTopDrivers] = useState<PriceDriver[]>([]);
  const [categoryStats, setCategoryStats] = useState<CategoryStats[]>([]);
  const [currentInflation, setCurrentInflation] = useState(0);
  
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const loadData = async () => {
    try {
      const settings = await getSettings();
      setIsPremium(settings.isPremium || false);
      setCountry(settings.country as 'AT' | 'DE');
      
      const isBitcoinMode = settings.bitcoinStandard || false;
      setBitcoinMode(isBitcoinMode);
      
      // Load BTC rate if Bitcoin mode is enabled
      if (isBitcoinMode) {
        try {
          const rate = await getBitcoinPrice();
          setBtcRate(rate);
        } catch (err) {
          console.error('Failed to load BTC rate:', err);
          setBtcRate(null);
        }
      }
      
      const allProducts = await getProducts();
      setProducts(allProducts);
      
      if (allProducts.length > 0) {
        // Calculate current inflation
        let totalWeightedInflation = 0;
        let totalWeight = 0;
        
        allProducts.forEach(product => {
          const priceIncrease = ((product.currentPrice - product.startPrice) / product.startPrice) * 100;
          totalWeightedInflation += product.weight * priceIncrease;
          totalWeight += product.weight;
        });
        
        const inflation = totalWeight > 0 ? totalWeightedInflation / totalWeight : 0;
        setCurrentInflation(inflation);
        
        // Generate stats
        setTopDrivers(getTopPriceDrivers(allProducts, 5));
        setCategoryStats(getCategoryBreakdown(allProducts));
      }
    } catch (error) {
      console.error('Error loading advanced stats:', error);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const handleUpgrade = () => {
    // TODO: Implement payment flow (Stripe integration)
    // For now: Show info message
    alert('Premium wird bald verfügbar sein!\n\nWährend der Beta-Phase ist die App komplett kostenlos. 🎉');
  };

  // Helper function for price formatting (with optional sign)
  const formatPrice = (eurAmount: number, includeSign: boolean = false): string => {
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

  // Helper for inflation label (keep "Inflation" even in BTC mode to avoid confusion)
  const getInflationLabel = (): string => {
    return bitcoinMode ? 'Inflation (₿)' : 'Inflation';
  };

  // Helper for inflation color (inverted in Bitcoin mode)
  const getInflationColor = (value: number): string => {
    if (bitcoinMode) {
      // In Bitcoin mode: negative = deflation = good (green)
      return value <= 0 ? '#4CAF50' : '#FF6B6B';
    }
    // In Euro mode: positive = inflation = bad (red)
    return value >= 0 ? '#FF6B6B' : '#4CAF50';
  };

  // If not premium, show paywall
  if (!isPremium) {
    return (
      <PremiumPaywall
        title="Erweiterte Statistiken"
        features={[
          'Top Preistreiber-Analyse',
          'Detaillierter Kategorie-Breakdown',
          'Zeitverlauf-Charts',
          '5-Jahres-Prognose',
          'Vergleich mit Durchschnitt',
        ]}
        onUpgrade={handleUpgrade}
      />
    );
  }

  // Premium content
  const totalMonthlyExpenses = products.reduce((sum, p) => sum + p.currentPrice, 0);
  const projections = getInflationProjection(totalMonthlyExpenses, currentInflation, 5);
  const comparison = compareWithAverage(products, country);

  return (
    <ScrollView style={[styles.container, isDark && styles.containerDark]}>
      <View style={styles.header}>
        <Text style={[styles.headerTitle, isDark && styles.textDark]}>
          Erweiterte Statistiken
        </Text>
        <View style={styles.premiumBadge}>
          <Ionicons name="star" size={16} color="#FFD700" />
          <Text style={styles.premiumText}>Premium</Text>
        </View>
      </View>

      {products.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons name="stats-chart-outline" size={64} color="#999" />
          <Text style={[styles.emptyText, isDark && styles.textDark]}>
            Füge Ausgaben hinzu, um erweiterte Statistiken zu sehen
          </Text>
        </View>
      ) : (
        <>
          {/* Top Price Drivers */}
          <View style={[styles.section, isDark && styles.sectionDark]}>
            <View style={styles.sectionHeader}>
              <Ionicons name="flame" size={24} color="#FF6B6B" />
              <Text style={[styles.sectionTitle, isDark && styles.textDark]}>
                Top Preistreiber
              </Text>
            </View>
            <Text style={[styles.sectionSubtitle, isDark && styles.textDark]}>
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
                <Text style={[styles.driverCategory, isDark && styles.textDark]}>
                  {driver.category}
                </Text>
                <View style={styles.driverStats}>
                  <View style={styles.driverStatItem}>
                    <Text style={[styles.driverStatLabel, isDark && styles.textDark]}>
                      Preisanstieg:
                    </Text>
                    <Text style={[styles.driverStatValue, { color: getInflationColor(driver.priceIncrease) }]}>
                      {driver.priceIncrease > 0 ? '+' : ''}{driver.priceIncrease.toFixed(1)}%
                    </Text>
                  </View>
                  <View style={styles.driverStatItem}>
                    <Text style={[styles.driverStatLabel, isDark && styles.textDark]}>
                      Absolut:
                    </Text>
                    <Text style={[styles.driverStatValue, isDark && styles.textDark]}>
                      {formatPrice(driver.absoluteIncrease, true)}
                    </Text>
                  </View>
                  <View style={styles.driverStatItem}>
                    <Text style={[styles.driverStatLabel, isDark && styles.textDark]}>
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

          {/* Category Breakdown */}
          <View style={[styles.section, isDark && styles.sectionDark]}>
            <View style={styles.sectionHeader}>
              <Ionicons name="pie-chart" size={24} color="#2196F3" />
              <Text style={[styles.sectionTitle, isDark && styles.textDark]}>
                Kategorie-Breakdown
              </Text>
            </View>
            <Text style={[styles.sectionSubtitle, isDark && styles.textDark]}>
              {getInflationLabel()} pro Kategorie
            </Text>
            
            {categoryStats.map((stat, index) => (
              <View key={index} style={styles.categoryCard}>
                <View style={styles.categoryHeader}>
                  <View style={[styles.categoryDot, { backgroundColor: stat.categoryColor }]} />
                  <Text style={[styles.categoryName, isDark && styles.textDark]}>
                    {stat.categoryName}
                  </Text>
                  <Text style={[styles.categoryInflation, { color: getInflationColor(stat.inflation) }]}>
                    {stat.inflation > 0 ? '+' : ''}{stat.inflation.toFixed(1)}%
                  </Text>
                </View>
                <View style={styles.categoryDetails}>
                  <Text style={[styles.categoryDetailText, isDark && styles.textDark]}>
                    {stat.productCount} Ausgabe{stat.productCount !== 1 ? 'n' : ''} • Gewichtung: {stat.totalWeight.toFixed(0)}%
                  </Text>
                </View>
              </View>
            ))}
          </View>

          {/* 5-Year Projection */}
          <View style={[styles.section, isDark && styles.sectionDark]}>
            <View style={styles.sectionHeader}>
              <Ionicons name="trending-up" size={24} color="#9C27B0" />
              <Text style={[styles.sectionTitle, isDark && styles.textDark]}>
                5-Jahres-Prognose
              </Text>
            </View>
            <Text style={[styles.sectionSubtitle, isDark && styles.textDark]}>
              Wenn die Preise so weitersteigen...
            </Text>
            
            <View style={styles.projectionCard}>
              <Text style={[styles.projectionLabel, isDark && styles.textDark]}>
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

          {/* Comparison with Average */}
          <View style={[styles.section, isDark && styles.sectionDark]}>
            <View style={styles.sectionHeader}>
              <Ionicons name="people" size={24} color="#4CAF50" />
              <Text style={[styles.sectionTitle, isDark && styles.textDark]}>
                Vergleich mit Durchschnitt ({country})
              </Text>
            </View>
            <Text style={[styles.sectionSubtitle, isDark && styles.textDark]}>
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
                    <Text style={[styles.comparisonText, isDark && styles.textDark]}>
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
        </>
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 10,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: '600',
    color: '#333',
  },
  textDark: {
    color: '#fff',
  },
  premiumBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFD70020',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
  },
  premiumText: {
    color: '#FFD700',
    fontSize: 12,
    fontWeight: 'bold',
    marginLeft: 4,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
    marginTop: 100,
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginTop: 20,
  },
  section: {
    backgroundColor: '#fff',
    marginHorizontal: 15,
    marginBottom: 15,
    borderRadius: 15,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionDark: {
    backgroundColor: '#1E1E1E',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginLeft: 10,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 15,
    marginLeft: 34,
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
  categoryCard: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  categoryHeader: {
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
  categoryName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    flex: 1,
  },
  categoryInflation: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  categoryDetails: {
    marginLeft: 22,
  },
  categoryDetailText: {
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
