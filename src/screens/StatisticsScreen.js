import { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, useColorScheme, TouchableOpacity } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { getProducts, getSettings } from '../services/database';
import { CATEGORIES } from '../types';

export default function StatisticsScreen({ navigation }) {
  const [products, setProducts] = useState([]);
  const [settings, setSettings] = useState(null);
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const loadData = async () => {
    try {
      const [prods, userSettings] = await Promise.all([getProducts(), getSettings()]);
      setProducts(prods);
      setSettings(userSettings);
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

  // Filter categories based on user selection
  const visibleCategories = CATEGORIES.filter(cat => {
    const selectedCategories = settings?.selectedCategories || [];
    return selectedCategories.length === 0 || selectedCategories.includes(cat.id);
  });

  // Calculate statistics
  const totalProducts = products.length;
  const totalWeight = products.reduce((sum, p) => sum + (parseFloat(p.weight) || 0), 0);
  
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

        {/* Pie Chart - Übersicht */}
        {categoryStats.length > 0 && (
          <View style={[styles.section, isDark && styles.sectionDark]}>
            <Text style={[styles.sectionTitle, isDark && styles.textDark]}>
              Verteilung nach Gewichtung
            </Text>
            <View style={styles.pieContainer}>
              <PolarChart
                data={categoryStats.map(item => ({
                  value: item.weight,
                  color: item.category.color,
                  label: `${item.category.name}\n${item.weight.toFixed(0)}%`
                }))}
                labelKey="label"
                valueKey="value"
                colorKey="color"
              >
                <Pie.Chart innerRadius={60} />
              </PolarChart>
            </View>
          </View>
        )}

        {/* Category Breakdown */}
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

            {/* Premium Badge */}
            <View style={styles.premiumActiveHint}>
              <Ionicons name="checkmark-circle" size={20} color="#4CAF50" />
              <Text style={[styles.premiumActiveText, isDark && styles.textDark]}>
                Premium aktiv • CSV Import/Export & Barcode Scanner verfügbar
              </Text>
            </View>

            {/* 5-Jahres-Vorschau Button */}
            <TouchableOpacity
              style={[styles.projectionButton, isDark && styles.projectionButtonDark]}
              onPress={() => navigation.navigate('AdvancedStats')}
            >
              <Ionicons name="trending-up" size={24} color="#FF6B6B" />
              <View style={styles.projectionButtonContent}>
                <Text style={[styles.projectionButtonTitle, isDark && styles.textDark]}>
                  5-Jahres-Vorschau
                </Text>
                <Text style={[styles.projectionButtonSubtitle, isDark && styles.textDarkMuted]}>
                  Projektion deiner zukünftigen Kosten
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={24} color={isDark ? '#666' : '#999'} />
            </TouchableOpacity>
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
});
